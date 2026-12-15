-- Busco equipo: isolated tables, accessible only to the server role.
begin;
create table public.lfg_posts (
 id uuid primary key default gen_random_uuid(),
 gamertag text not null check (char_length(gamertag) between 2 and 32),
 mode text not null check (mode in ('Multijugador','Horda','Campaña')),
 platform text not null check (platform in ('Xbox','PC','PlayStation')),
 kind text not null check (kind in ('now','today','recurring')),
 free_slots integer not null check (free_slots between 1 and 3),
 mic boolean not null,
 whatsapp text check (whatsapp ~ '^[1-9][0-9]{7,14}$'),
 zone text not null,
 days integer[] not null default '{}',
 start_time time, end_time time,
 starts_at timestamptz, expires_at timestamptz,
 state text not null default 'inactive' check (state in ('active','inactive','closed','full')),
 token_hash text not null check (length(token_hash)=64),
 created_at timestamptz not null default now()
);
create index lfg_active_idx on public.lfg_posts(expires_at) where state='active';
create table public.lfg_limits (
 id bigint generated always as identity primary key,
 ip_hash text not null, tag text not null default '', action text not null,
 created_at timestamptz not null default now()
);
create index lfg_limits_ip_idx on public.lfg_limits(ip_hash, action, created_at);
create index lfg_limits_tag_idx on public.lfg_limits(tag, action, created_at);
create table public.lfg_reports (
 post_id uuid not null references public.lfg_posts(id) on delete cascade,
 ip_hash text not null, reason text not null check (reason in ('Spam','Datos falsos','Conducta inapropiada','Otro')),
 created_at timestamptz not null default now(), primary key(post_id,ip_hash)
);
alter table public.lfg_posts enable row level security;
alter table public.lfg_limits enable row level security;
alter table public.lfg_reports enable row level security;
revoke all on public.lfg_posts, public.lfg_limits, public.lfg_reports from public, anon, authenticated;
grant select,insert,update,delete on public.lfg_posts, public.lfg_limits, public.lfg_reports to service_role;
grant usage,select on sequence public.lfg_limits_id_seq to service_role;

create function public.lfg_public(p public.lfg_posts) returns jsonb
language sql stable security invoker set search_path='' as $$
 select jsonb_build_object('id',p.id,'gamertag',p.gamertag,'mode',p.mode,'platform',p.platform,
 'kind',p.kind,'free_slots',p.free_slots,'mic',p.mic,'starts_at',p.starts_at,'expires_at',p.expires_at)
$$;
revoke all on function public.lfg_public(public.lfg_posts) from public,anon,authenticated;
grant execute on function public.lfg_public(public.lfg_posts) to service_role;

create function public.lfg_dispatch(a text, d jsonb, ip text) returns jsonb
language plpgsql security invoker set search_path='' as $$
declare
 p public.lfg_posts; t timestamptz := clock_timestamp(); local_day date; 
 v_tag text := ''; rate_action text; limit_ip integer;
begin
 if a='list' then
   return jsonb_build_object('posts',coalesce((select jsonb_agg(public.lfg_public(sub.p) order by (sub.p).starts_at,(sub.p).created_at desc)
     from (select p2 as p from public.lfg_posts p2 where state='active' and expires_at>t order by starts_at,created_at desc limit 300) sub),'[]'::jsonb),'server_time',t);
 end if;
 if ip is null or length(ip)<>64 then raise exception 'Solicitud inválida'; end if;
 if a in ('activate','close','full','manage','join','report') then
   select * into p from public.lfg_posts where id=(d->>'id')::uuid for update;
   if not found then raise exception 'Publicación no disponible'; end if;
   if a in ('activate','close','full','manage') and p.token_hash is distinct from d->>'token_hash' then raise exception 'Enlace privado inválido'; end if;
   if a in ('join','report') and (p.state<>'active' or p.expires_at<=t) then raise exception 'La publicación ya no está activa'; end if;
 end if;
 if a='publish' then v_tag := lower(regexp_replace(trim(d->>'gamertag'), '\s+', ' ', 'g')); end if;
 if a='activate' then v_tag:=lower(regexp_replace(trim(p.gamertag), '\s+', ' ', 'g')); end if;
 if a in ('publish','activate','join','report') then
   rate_action := case when a in ('publish','activate') then 'publish' else a end;
   limit_ip := case rate_action when 'publish' then 5 when 'report' then 10 else 30 end;
   perform pg_advisory_xact_lock(hashtextextended('lfg:ip:'||ip,0));
   if v_tag<>'' then perform pg_advisory_xact_lock(hashtextextended('lfg:tag:'||v_tag,0)); end if;
   if (select count(*) from public.lfg_limits where ip_hash=ip and action=rate_action and created_at>t-interval '1 hour')>=limit_ip
     or (v_tag<>'' and (select count(*) from public.lfg_limits where lfg_limits.tag=v_tag and action=rate_action and created_at>t-interval '1 hour')>=3)
   then raise exception 'Límite por hora alcanzado. Intenta más tarde'; end if;
   insert into public.lfg_limits(ip_hash,tag,action) values(ip,v_tag,rate_action);
 end if;
 if a='publish' then
   if not exists(select 1 from pg_timezone_names where name=d->>'zone') then raise exception 'Zona horaria inválida'; end if;
   p.gamertag:=trim(d->>'gamertag'); p.mode:=d->>'mode'; p.platform:=d->>'platform'; p.kind:=d->>'kind';
   p.free_slots:=(d->>'free_slots')::integer; p.mic:=(d->>'mic')::boolean; p.whatsapp:=nullif(d->>'whatsapp','');
   p.zone:=d->>'zone'; p.token_hash:=d->>'token_hash';
   p.days:=array(select jsonb_array_elements_text(coalesce(d->'days','[]'::jsonb))::integer);
   p.start_time:=nullif(d->>'start_time','')::time; p.end_time:=nullif(d->>'end_time','')::time;
   if p.kind<>'now' and (p.start_time is null or p.end_time is null or p.end_time<=p.start_time) then raise exception 'El horario debe terminar después de comenzar, el mismo día'; end if;
   if p.kind='recurring' and (cardinality(p.days)=0 or not p.days <@ array[0,1,2,3,4,5,6]) then raise exception 'Selecciona días de la semana'; end if;
   if p.kind='now' then p.starts_at:=t; p.expires_at:=t+interval '2 hours'; p.state:='active';
   elsif p.kind='today' then
     local_day:=(t at time zone p.zone)::date;
     p.starts_at:=(local_day+p.start_time) at time zone p.zone; p.expires_at:=(local_day+p.end_time) at time zone p.zone;
     if p.expires_at<=t then raise exception 'Ese horario ya terminó'; end if;
     p.state:='active';
   else p.state:='inactive'; end if;
   insert into public.lfg_posts(gamertag,mode,platform,kind,free_slots,mic,whatsapp,zone,days,start_time,end_time,starts_at,expires_at,state,token_hash)
   values(p.gamertag,p.mode,p.platform,p.kind,p.free_slots,p.mic,p.whatsapp,p.zone,p.days,p.start_time,p.end_time,p.starts_at,p.expires_at,p.state,p.token_hash) returning * into p;
 elsif a='activate' then
   if p.kind<>'recurring' then raise exception 'No es un perfil recurrente'; end if;
   local_day:=(t at time zone p.zone)::date;
   if not extract(dow from local_day)::integer=any(p.days) then raise exception 'Hoy no está incluido en tus días de juego'; end if;
   if p.state='active' and p.expires_at>t then return jsonb_build_object('post',public.lfg_public(p),'state',p.state,'already_active',true,'days',p.days,'start_time',p.start_time,'end_time',p.end_time,'zone',p.zone); end if;
   p.starts_at:=(local_day+p.start_time) at time zone p.zone; p.expires_at:=(local_day+p.end_time) at time zone p.zone;
   if p.expires_at<=t then raise exception 'Tu horario de hoy ya terminó'; end if;
   update public.lfg_posts set starts_at=p.starts_at,expires_at=p.expires_at,state='active' where id=p.id returning * into p;
 elsif a in ('close','full') then
   update public.lfg_posts set state=case when a='full' then 'full' else 'closed' end where id=p.id returning * into p;
 elsif a='join' then
   return jsonb_build_object('gamertag',p.gamertag,'whatsapp',p.whatsapp,'mode',p.mode);
 elsif a='report' then
   insert into public.lfg_reports(post_id,ip_hash,reason) values(p.id,ip,d->>'reason') on conflict do nothing;
   return jsonb_build_object('ok',true);
 elsif a<>'manage' then raise exception 'Acción inválida'; end if;
 return jsonb_build_object('post',public.lfg_public(p),'state',case when p.state='active' and p.expires_at<=t then 'inactive' else p.state end,
   'days',p.days,'start_time',p.start_time,'end_time',p.end_time,'zone',p.zone);
end $$;
revoke all on function public.lfg_dispatch(text,jsonb,text) from public,anon,authenticated;
grant execute on function public.lfg_dispatch(text,jsonb,text) to service_role;
commit;
