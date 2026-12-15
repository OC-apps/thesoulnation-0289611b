-- Run only after docs/busco-equipo.sql in a test DB; rolls back fixtures.
begin;
do $$
declare
 r jsonb; listed jsonb; p uuid; q uuid; a jsonb;
 ip text := repeat('1',64); secret text := repeat('a',64);
begin
 if has_table_privilege('anon','public.lfg_posts','SELECT')
 or has_table_privilege('authenticated','public.lfg_posts','SELECT')
 or has_function_privilege('anon','public.lfg_dispatch(text,jsonb,text)','EXECUTE')
 or has_function_privilege('authenticated','public.lfg_dispatch(text,jsonb,text)','EXECUTE')
 then raise exception 'Public access should be revoked'; end if;
 a:=jsonb_build_object('gamertag','QA Player','mode','Horda','platform','PC','kind','now','free_slots',2,'mic',true,'whatsapp','15550101234','zone','UTC','days','[]'::jsonb,'start_time','','end_time','','token_hash',secret);
 r:=public.lfg_dispatch('publish',a,ip);
 p:=(r->'post'->>'id')::uuid;
 if r->>'state'<>'active' or abs(extract(epoch from ((r->'post'->>'expires_at')::timestamptz-(r->'post'->>'starts_at')::timestamptz))-7200)>1 then raise exception 'Invalid expiry'; end if;
 listed:=public.lfg_dispatch('list','{}','');
 if not (listed->'posts' @> jsonb_build_array(jsonb_build_object('id',p))) or listed::text like '%15550101234%' or listed::text like '%token_hash%' then raise exception 'Public list leak or missing post'; end if;
 r:=public.lfg_dispatch('join',jsonb_build_object('id',p),ip);
 if r->>'whatsapp'<>'15550101234' then raise exception 'Contact missing'; end if;
 begin
  perform public.lfg_dispatch('full',jsonb_build_object('id',p,'token_hash',repeat('b',64)),ip);
  raise exception 'TEST FAILED: accepted invalid token';
 exception when raise_exception then if sqlerrm<>'Enlace privado inválido' then raise; end if; end;
 perform public.lfg_dispatch('report',jsonb_build_object('id',p,'reason','Spam'),ip);
 perform public.lfg_dispatch('report',jsonb_build_object('id',p,'reason','Spam'),ip);
 if (select count(*) from public.lfg_reports where post_id=p)<>1 then raise exception 'Duplicate report'; end if;
 perform public.lfg_dispatch('full',jsonb_build_object('id',p,'token_hash',secret),ip);
 if public.lfg_dispatch('list','{}','')->'posts' @> jsonb_build_array(jsonb_build_object('id',p)) then raise exception 'Full post still listed'; end if;
 r:=public.lfg_dispatch('publish',a||'{"gamertag":"QA Other","whatsapp":""}',ip); q:=(r->'post'->>'id')::uuid;
 update public.lfg_posts set expires_at=clock_timestamp()-interval '1 second' where id=q;
 if public.lfg_dispatch('list','{}','')->'posts' @> jsonb_build_array(jsonb_build_object('id',q)) then raise exception 'Expired post still listed'; end if;
 begin
  perform public.lfg_dispatch('join',jsonb_build_object('id',q),ip);
  raise exception 'TEST FAILED: joined expired post';
 exception when raise_exception then if sqlerrm<>'La publicación ya no está activa' then raise; end if; end;
 r:=public.lfg_dispatch('publish',a||'{"gamertag":"QA Fixed","kind":"recurring","start_time":"00:00","end_time":"23:59","days":[0,1,2,3,4,5,6]}',ip);
 q:=(r->'post'->>'id')::uuid;
 if r->>'state'<>'inactive' then raise exception 'Recurring appeared without activation'; end if;
 if (clock_timestamp() at time zone 'UTC')::time < '23:59'::time then
  r:=public.lfg_dispatch('activate',jsonb_build_object('id',q,'token_hash',secret),ip);
  if r->>'state'<>'active' then raise exception 'Activation failed'; end if;
  perform public.lfg_dispatch('close',jsonb_build_object('id',q,'token_hash',secret),ip);
 end if;
 -- Distinct IPs, same normalized gamertag: fourth publication rejected.
 for i in 1..3 loop
  perform public.lfg_dispatch('publish',a||'{"gamertag":"QA Limit"}',repeat(i::text,64)||'');
 end loop;
 begin
  perform public.lfg_dispatch('publish',a||'{"gamertag":"qa limit"}',repeat('8',64));
  raise exception 'TEST FAILED: exceeded gamertag quota';
 exception when raise_exception then if sqlerrm not like 'Límite%' then raise; end if; end;
 raise notice 'Busco equipo SQL tests passed';
end $$;
rollback;
