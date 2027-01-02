-- 2027-01-01: administradores entran con correo y clave (Supabase Auth). La clave vieja sigue valiendo por si acaso.
insert into privado.ajustes(clave,valor) values ('admin_correos','idealiting@gmail.com')
  on conflict (clave) do nothing;

create or replace function privado.es_admin(p_token text)
 returns boolean language sql stable security definer
 set search_path to 'public','extensions','privado'
as $f$
  select exists(select 1 from privado.ajustes where clave='admin_hash' and valor = crypt(coalesce(p_token,''), valor))
      or (coalesce(auth.jwt()->>'role','') = 'authenticated'
          and lower(coalesce(auth.jwt()->>'email','')) <> ''
          and lower(auth.jwt()->>'email') = any(string_to_array(replace(lower(coalesce((select valor from privado.ajustes where clave='admin_correos'),'')),' ',''), ',')))
$f$;

create or replace function public.adm_soy()
 returns jsonb language sql stable security definer
 set search_path to 'public','privado'
as $f$
  select jsonb_build_object('ok', true, 'email', coalesce(auth.jwt()->>'email',''), 'admin', privado.es_admin(null))
$f$;
grant execute on function public.adm_soy() to anon, authenticated;

-- El banner pasa por la función mt (sin JWT en la base): aceptar también el token de sesión del administrador.
create or replace function privado.admin_por_token(p_token text)
 returns boolean language plpgsql stable security definer
 set search_path to 'public','extensions','privado'
as $f$
declare p text; j jsonb;
begin
  if coalesce(p_token,'') !~ '^[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$' then return false; end if;
  p := translate(split_part(p_token,'.',2),'-_','+/'); p := p || repeat('=', (4 - length(p) % 4) % 4);
  j := convert_from(decode(p,'base64'),'utf8')::jsonb;
  if coalesce((j->>'exp')::bigint,0) < extract(epoch from now()) then return false; end if;
  return exists(select 1 from auth.sessions s join auth.users u on u.id = s.user_id
     where s.id = (j->>'session_id')::uuid and u.id = (j->>'sub')::uuid and (s.not_after is null or s.not_after > now())
       and lower(u.email) = any(string_to_array(replace(lower(coalesce((select valor from privado.ajustes where clave='admin_correos'),'')),' ',''), ',')));
exception when others then return false;
end $f$;

create or replace function privado.es_admin(p_token text)
 returns boolean language sql stable security definer
 set search_path to 'public','extensions','privado'
as $f$
  select exists(select 1 from privado.ajustes where clave='admin_hash' and valor = crypt(coalesce(p_token,''), valor))
      or (coalesce(auth.jwt()->>'role','') = 'authenticated'
          and lower(coalesce(auth.jwt()->>'email','')) <> ''
          and lower(auth.jwt()->>'email') = any(string_to_array(replace(lower(coalesce((select valor from privado.ajustes where clave='admin_correos'),'')),' ',''), ',')))
      or privado.admin_por_token(p_token)
$f$;
