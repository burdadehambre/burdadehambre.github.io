-- 2027-01-02: ganancia de la plataforma por km (cliente − motorizado según mt.config tarifa_bdh), pedidos de delivery ENTREGADOS.
create or replace function mt.tarifa_calc(p_km numeric, p_quien text) returns numeric language sql stable set search_path to '' as $f$
  with t as (select valor v from mt.config where clave='tarifa_bdh'), x as (
    select coalesce((v->>'kmMin')::numeric,0) a, greatest(coalesce((v->>'kmMin')::numeric,0), coalesce((v->>'kmBase')::numeric,0)) b,
           (v->p_quien->>'min')::numeric mn, (v->p_quien->>'base')::numeric bs, (v->p_quien->>'km')::numeric k from t)
  select round(case when greatest(p_km,0) <= a then mn
                    when p_km <= b then mn + case when b > a then (bs-mn)*(p_km-a)/(b-a) else 0 end
                    else bs + (p_km-b)*k end, 2) from x $f$;

create or replace function public.mt_admin_ganancia(p_token text) returns jsonb language plpgsql stable security definer
 set search_path to 'public','extensions','privado' as $f$
declare hoy date := (now() at time zone 'America/Caracas')::date; lunes date;
begin
  if not privado.es_admin(p_token) then return jsonb_build_object('ok',false,'error','Sin permiso'); end if;
  lunes := hoy - ((extract(isodow from hoy)::int) - 1);
  return (with p as (
      select f.negocio, (f.valores[3])::date fecha, f.valores[11] nota,
             coalesce(nullif(substring(f.valores[11] from '\(([0-9.]+)\s*km\)'),'')::numeric, 0) km
      from mt.filas f where f.hoja='Pedidos' and f.fila > 1 and f.valores[12] = 'entregado' and f.valores[11] ~ 'Delivery: \$'
        and f.valores[3] ~ '^\d{4}-\d{2}-\d{2}$' and (f.valores[3])::date >= lunes),
    g as (select p.*, mt.tarifa_calc(km,'cli') - mt.tarifa_calc(km,'moto') plat, p.nota ~ 'Referido:' ref from p),
    n as (select g.negocio, coalesce(max(m.nombre), g.negocio) nombre,
        count(*) filter (where fecha = hoy) ped_hoy, coalesce(sum(km) filter (where fecha = hoy),0) km_hoy,
        coalesce(sum(plat) filter (where fecha = hoy),0) plat_hoy, coalesce(sum(case when ref then plat/2 else 0 end) filter (where fecha = hoy),0) ref_hoy,
        count(*) ped_sem, coalesce(sum(km),0) km_sem, coalesce(sum(plat),0) plat_sem, coalesce(sum(case when ref then plat/2 else 0 end),0) ref_sem
      from g left join mt.negocios m on m.id = g.negocio group by g.negocio)
    select jsonb_build_object('ok',true,'hoy',hoy,'desde',lunes,'negocios',coalesce(jsonb_agg(to_jsonb(n) order by n.plat_sem desc),'[]'::jsonb)) from n);
end $f$;
grant execute on function public.mt_admin_ganancia(text) to anon, authenticated;
