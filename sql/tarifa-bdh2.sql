-- 2027-01-02: tarifa por tramos (David): cliente $0.60 hasta 1 km, $1.00 a 2 km, luego $0.50/km; plataforma $0.10/km, el resto al motorizado.
update mt.config set valor = '{"kmMin":1,"kmBase":2,"cli":{"min":0.60,"base":1.00,"km":0.50},"moto":{"min":0.50,"base":0.80,"km":0.40}}'::jsonb, actualizado = now() where clave = 'tarifa_bdh';
create or replace function public.mt_admin_tarifa2(p_token text, p_km_min numeric, p_km_base numeric, p_cli_min numeric, p_cli_base numeric, p_cli_km numeric, p_moto_min numeric, p_moto_base numeric, p_moto_km numeric)
 returns jsonb language plpgsql security definer set search_path to 'public','extensions','privado'
as $f$
begin
  if not privado.es_admin(p_token) then return jsonb_build_object('ok',false,'error','Sin permiso'); end if;
  if p_km_min is null or p_km_base is null or p_km_min < 0 or p_km_base < p_km_min or p_km_base > 50
     or least(p_cli_min,p_cli_base,p_cli_km,p_moto_min,p_moto_base,p_moto_km) < 0 or greatest(p_cli_min,p_cli_base,p_cli_km,p_moto_min,p_moto_base,p_moto_km) > 50 then
    return jsonb_build_object('ok',false,'error','Revisa los números'); end if;
  if p_moto_min > p_cli_min or p_moto_base > p_cli_base or p_moto_km > p_cli_km then return jsonb_build_object('ok',false,'error','El motorizado no puede ganar más de lo que paga el cliente'); end if;
  update mt.config set valor = jsonb_build_object('kmMin',p_km_min,'kmBase',p_km_base,'cli',jsonb_build_object('min',p_cli_min,'base',p_cli_base,'km',p_cli_km),'moto',jsonb_build_object('min',p_moto_min,'base',p_moto_base,'km',p_moto_km)), actualizado = now() where clave = 'tarifa_bdh';
  return jsonb_build_object('ok',true,'tarifa',(select valor from mt.config where clave='tarifa_bdh'));
end $f$;
grant execute on function public.mt_admin_tarifa2(text,numeric,numeric,numeric,numeric,numeric,numeric,numeric,numeric) to anon, authenticated;
drop function if exists public.mt_admin_tarifa(text,numeric,numeric,numeric,numeric,numeric);
