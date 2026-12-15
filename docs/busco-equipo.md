# Busco equipo — configuración y despliegue

## Base revisada y arquitectura
La rama de producción es `recuperacion-independiente` del repositorio `OC-apps/thesoulnation-0289611b`. El sitio ya utiliza React 19, TanStack Start/Router, Vite, Tailwind 4, Cloudflare Workers y Supabase. No hace falta otro backend ni una cuenta de jugador para el tablero. El registro voluntario por correo utiliza Supabase Auth para acceder al grupo de WhatsApp. Se reutiliza el Worker y la base Supabase existente; coste incremental esperado $0 dentro de las cuotas de los planes actuales. No se garantiza tráfico ilimitado.

La ruta `/busco-equipo` aparece en los accesos de la portada. Las peticiones van al endpoint del Worker de mismo origen `/api/busco-equipo`. El Worker valida las entradas y llama a una función SQL con la clave exclusivamente de servidor. La función filtra la caducidad por reloj del servidor, registra límites y entrega al cliente solo columnas públicas. La interfaz refresca cada 20 segundos cuando está visible y retira automáticamente las tarjetas vencidas cada segundo. Horarios UTC almacenados y conversión a hora local con Intl. En los horarios de hoy se exige una ventana dentro del mismo día de la zona del autor. Un horario fijo se activa únicamente en un día seleccionado y antes de finalizar su ventana; no se reactiva solo.

## 1. Base de datos (Supabase)
1. En el proyecto **The Soul Nation.** de Supabase, abre SQL Editor.
2. Usa una base de prueba si está disponible. Revisa y ejecuta `docs/busco-equipo.sql` una sola vez. Es una transacción que crea tres tablas, dos funciones y permisos; no altera ninguna tabla del sitio actual.
3. En prueba, ejecuta `tests/busco-equipo.sql` para verificar. Los datos sintéticos se revierten al final. La CI de esta rama también prueba el SQL en Postgres aislado.
4. Comprueba que RLS está activado en las tres tablas y que los roles anon/authenticated no tienen acceso ni a las tablas ni a las funciones. No añadas políticas públicas.
5. Para registrar la migración con Supabase CLI, crea una nueva con `supabase migration new busco_equipo`, copia el SQL, y aplica mediante tu flujo de migraciones **en vez** del SQL Editor, nunca ambos.

### Moderación y retención
Los reportes quedan en `public.lfg_reports` para revisión en Supabase Table Editor. Un reporte por IP anonimizada por publicación. Si el administrador confirma abuso puede cambiar state a closed. La caducidad no necesita Cron: SQL excluye siempre los vencidos. Para minimizar la retención, programar una tarea diaria en Supabase Cron (opcional, o ejecutar manualmente). Revisar registros antes de borrarlos.

```sql
delete from public.lfg_limits where created_at < now() - interval '24 hours';
delete from public.lfg_posts
where (kind <> 'recurring' and created_at < now() - interval '7 days')
   or (kind = 'recurring' and coalesce(expires_at,created_at) < now() - interval '180 days');
```

Los reportes de publicaciones purgadas se eliminan por cascada. Informa a los visitantes de que WhatsApp es voluntario y su destinatario puede ver el número al tocar «Me uno». Como todo contacto directo de WhatsApp, no puede garantizarse que el destinatario no guarde el número. No se divulga en listado, enlaces públicos, imagen, Discord o Telegram. No se guardan IP en claro: HMAC con secreto. Tokens de gestión aleatorios de 256 bits; solo hash en base de datos, el enlace usa fragmento #gestion (no se transmite por URL al servidor). Guardado local para el autor; si pierde el enlace y el almacenamiento no hay recuperación sin cuenta. No compartir ese enlace.

## 2. Variables de entorno
Configurar en **Cloudflare Workers > thesoulnationwebsite > Settings > Variables and Secrets** (o Worker de prueba).

| Variable | Requerida | Uso |
|---|---|---|
| SUPABASE_URL | Sí (existente) | URL del proyecto, ya en wrangler.jsonc |
| SUPABASE_SERVICE_ROLE_KEY | Sí (existente) | Secreto del servidor, jamás VITE_ ni código cliente |
| LFG_IP_SECRET | Sí (nueva) | Secreto aleatorio ≥32 caracteres, p. ej. `openssl rand -hex 32` |
| LFG_DISCORD_WEBHOOK_URL | No | Webhook exclusivo del canal Busco equipo |
| LFG_TELEGRAM_BOT_TOKEN | No | Token del bot oficial |
| LFG_TELEGRAM_CHAT_ID | No | ID del grupo/canal destino |

Para desarrollo local crea `.dev.vars` o las variables del entorno local (no las publiques ni las agregues al repo). No utilices claves de producción en un equipo compartido. En producción la IP se obtiene del encabezado CF-Connecting-IP del Worker; localhost tiene un bucket de prueba común. Límites: 5 publicaciones/activaciones por IP/hora, 3 por gamertag normalizado/hora, 30 contactos / 10 reportes por IP/hora. No es defensa absoluta contra bots distribuidos; para mayor volumen añadir Turnstile.

## 3. Avisos opcionales
- Discord: ajustes de canal > Integraciones > Webhooks > Nuevo webhook. Copia la URL a LFG_DISCORD_WEBHOOK_URL como secret. No reutilizar el de reclutamiento. No se permiten menciones.
- Telegram: crea un bot con @BotFather, agrégalo al grupo o canal y dale permiso de publicar. Obtén el chat ID mediante la API oficial de Telegram (por ejemplo getUpdates tras un mensaje al bot; en canal público también admite @nombrecanal). Guarda token y chat ID como variables.
- Si no configuras los avisos, publicar funciona igual. La entrega es inmediata y best-effort con timeout de 4 s; si falla el servicio, el equipo sigue publicado. No se reintenta automáticamente. Los avisos no contienen números ni tokens; horario explícito UTC y enlace público.
- No existe integración automática con WhatsApp: solo la apertura directa de wa.me por el visitante.

## 4. Build y despliegue
1. `git switch feature/busco-equipo`
2. `bun install --frozen-lockfile` y `bun run build`. Mantén el lockfile existente.
3. `bun run dev` para pruebas locales con una base aislada. El endpoint utiliza el servidor personalizado.
4. Verifica el workflow **Busco equipo — verification** de la rama. Genera el árbol de rutas automáticamente al construir.
5. Para preview en Workers Builds: abre el Worker > Settings > Build > Branch control, conserva `recuperacion-independiente` como producción y habilita previews para `feature/busco-equipo`. Build command: `bun run build`; Preview command: `npx wrangler preview` (Wrangler 4.135.0 o posterior). Configura sus propias variables y una base de prueba. Alternativamente, crea un Worker de pruebas con otro nombre y variables propias. No uses una Version URL con los recursos de producción para pruebas aisladas. Consulta [Cloudflare Workers — ramas](https://developers.cloudflare.com/workers/ci-cd/builds/build-branches/) y [TanStack Start](https://developers.cloudflare.com/workers/framework-guides/web-apps/tanstack-start/). No conectes todavía thesoulnation.org.
6. Tras pruebas y revisión, fusiona la rama hacia `recuperacion-independiente` (no main). En el Worker de producción, instala los nuevos secretos y aplica el SQL antes de desplegar usando el proceso existente (Build: `bun run build`, Deploy: `npx wrangler deploy`). No se requiere migrar ni reemplazar los datos anteriores.

## 5. Pruebas manuales desde dos dispositivos
- Abrir /busco-equipo: sin configurar el backend se muestra un mensaje explícito, no una lista falsa.
- Publicar «Estoy jugando ahora», probar Xbox, PC y PlayStation, slots de 1/4, 2/4 y 3/4. Debe caducar a las 2 horas; en prueba ajustar expires_at al pasado para acelerar.
- Crear horario hoy y abrir desde otro dispositivo con otra zona horaria: se muestran los mismos instantes convertidos. Cambiar filtros, verificar estado «Jugando ahora» durante la ventana.
- Abrir enlace privado en incógnito, marcar equipo completo/cerrar, verificar desaparición y que enlace inválido no autoriza.
- Crear recurrente, activar «Hoy sí juego», cerrar, probar otro día. Antes de activar no aparece.
- Publicar sin WhatsApp: Me uno muestra gamertag y copiar. Publicar con número de prueba autorizado: solo al pulsar Me uno abre wa.me con mensaje correcto; no enviar mensajes de prueba a terceros sin permiso.
- Inspeccionar GET /api/busco-equipo: solo campos públicos y hora servidor. No hay números, IP, hashes ni tokens.
- Reportar, verificar registro y límites por hora. Compartir tarjeta 1080×1920: Web Share si disponible; descarga PNG si no, enlace público para pegar en historia/estado. La imagen incluye dominio e ID; el enlace de una imagen no es clicable.
- Verificar accesos antiguos: portada, roster, Soul News, StreamPack, Xplicit Cup, administración. No sustituir ningún recurso actual.


## Registro opcional: comunidad de jugadores de Gears of War
En /busco-equipo hay un acceso a la comunidad de jugadores distinto de la solicitud de ingreso al roster. Las publicaciones y los contactos del tablero siguen funcionando sin iniciar sesión. No se crean perfiles de roster ni se conceden permisos administrativos.

1. Configura **LFG_COMMUNITY_WHATSAPP_URL** como secreto del Worker con el enlace de invitación HTTPS oficial (chat.whatsapp.com). No se agrega al repositorio.
2. Configura **LFG_AUTH_PUBLISHABLE_KEY** con la clave pública sb_publishable_ del mismo proyecto indicado en SUPABASE_URL. Nunca uses una clave secreta o service_role en esta variable.
3. En Supabase Auth, habilita el proveedor Email y permite nuevas altas. En URL Configuration permite exactamente https://thesoulnation.org/busco-equipo (y las URL de pruebas que controles). Conserva las demás URL existentes. El registro usa magic link con PKCE: el jugador debe abrir el correo en el mismo navegador en que lo solicitó.
4. El proveedor Email necesita envío de correo operativo. Supabase limita su SMTP predeterminado, que no está diseñado para un público general; configura un SMTP autorizado para el dominio y comprueba la entrega. Revisa las cuotas y límites de Auth antes de abrir la comunidad. No hay nuevas tablas ni migraciones para Auth. Documentación: https://supabase.com/docs/guides/auth/auth-email-passwordless y https://supabase.com/docs/guides/auth/auth-smtp.
5. Mantén las protecciones de Auth contra envíos abusivos. Si activas CAPTCHA en Auth, será necesario integrar el widget/token en el formulario antes de habilitarlo; esta versión no lo envía.
6. Para validar, entra en incógnito, verifica correo, solicita el acceso y abre el grupo. Cierra sesión y verifica que el endpoint privado devuelve 401 sin sesión. El endpoint no devuelve la invitación en el GET público y valida la identidad y correo confirmado con Auth al solicitar acceso. No almacenar el link en el frontend ni en el listado público.

Si faltan el link o las claves, el acceso indica que está en preparación; no se rompe el tablero. WhatsApp controla las altas reales. Una vez que un usuario recibe una invitación de grupo, puede reenviarla: activa la aprobación de nuevos miembros del grupo si necesitas moderación y rota el enlace si se difunde. No se automatizan mensajes ni se registran números de WhatsApp. La pertenencia al grupo no es una incorporación a The Soul Nation.
