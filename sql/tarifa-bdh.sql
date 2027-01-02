-- 2027-01-01: tarifa de delivery fija de Burda de hambre, la cambia solo el dueño desde Mi administración.
insert into mt.config(clave,valor) values ('tarifa_bdh','{"kmBase":2,"cli":[0.55,0.40],"moto":[0.45,0.30]}'::jsonb)
  on conflict (clave) do nothing;

create or replace function public.mt_info(p_id text)
 returns jsonb language sql stable security definer set search_path to ''
as $f$
  select coalesce((select jsonb_build_object('ok', true, 'id', id, 'nombre', nombre, 'estado', estado, 'ajustes', ajustes - 'privado',
      'tarifa', (select valor from mt.config where clave = 'tarifa_bdh')) from mt.negocios where id = lower(p_id)),
    jsonb_build_object('ok', false, 'error', 'No existe')) $f$;

create or replace function public.mt_tarifa_bdh()
 returns jsonb language sql stable security definer set search_path to ''
as $f$ select coalesce((select valor from mt.config where clave = 'tarifa_bdh'), '{}'::jsonb) $f$;
grant execute on function public.mt_tarifa_bdh() to anon, authenticated;

create or replace function public.mt_admin_tarifa(p_token text, p_km_base numeric, p_cli1 numeric, p_cli2 numeric, p_moto1 numeric, p_moto2 numeric)
 returns jsonb language plpgsql security definer set search_path to 'public','extensions','privado'
as $f$
begin
  if not privado.es_admin(p_token) then return jsonb_build_object('ok',false,'error','Sin permiso'); end if;
  if p_km_base is null or p_km_base < 0 or p_km_base > 50 or least(p_cli1,p_cli2,p_moto1,p_moto2) < 0 or greatest(p_cli1,p_cli2,p_moto1,p_moto2) > 20 then
    return jsonb_build_object('ok',false,'error','Revisa los números'); end if;
  insert into mt.config(clave,valor,actualizado) values ('tarifa_bdh', jsonb_build_object('kmBase',p_km_base,'cli',jsonb_build_array(p_cli1,p_cli2),'moto',jsonb_build_array(p_moto1,p_moto2)), now())
    on conflict (clave) do update set valor = excluded.valor, actualizado = now();
  return jsonb_build_object('ok',true,'tarifa',(select valor from mt.config where clave='tarifa_bdh'));
end $f$;
grant execute on function public.mt_admin_tarifa(text,numeric,numeric,numeric,numeric,numeric) to anon, authenticated;
