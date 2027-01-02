create table if not exists mt.informes(semana date not null, tipo text not null, clave text not null, datos jsonb not null, creado timestamptz default now(), primary key(semana,tipo,clave));
alter table mt.informes enable row level security;
insert into mt.config(clave,valor) values('correo_informe',to_jsonb('idealiting@gmail.com'::text)) on conflict (clave) do nothing;

create or replace function mt.dinero(n numeric) returns text language sql immutable as $$ select '$'||to_char(coalesce(n,0),'FM999990.00') $$;

create or replace function mt.informe_semanal(p_lunes date default null, p_enviar boolean default true) returns jsonb
language plpgsql security definer set search_path to '' as $f$
declare
  lunes date := coalesce(p_lunes, date_trunc('week',(now() at time zone 'America/Caracas'))::date);
  d1 date := lunes - 7; d2 date := lunes - 1;
  r record; txt text; html text; tot jsonb; tabla text; n_mail int := 0; yo text;
  cab text := '<div style="font-family:Arial,sans-serif;max-width:560px;margin:auto;color:#2a0a03"><div style="background:#140906;color:#ffd23f;padding:14px 18px;font-size:20px;font-weight:bold;border-bottom:4px solid #ffd23f">Burda de hambre</div><div style="padding:16px 18px">';
  pie text := '<p style="color:#888;font-size:12px;margin-top:22px">Resumen automático de Burda de hambre. Los pedidos de esa semana se archivan después de este correo.</p></div></div>';
begin
  select valor #>> '{}' into yo from mt.config where clave='correo_informe';
  create temp table if not exists _p on commit drop as select 1 x limit 0; drop table _p;
  create temp table _p on commit drop as
    select f.negocio, (f.valores[3])::date dia, lower(coalesce(f.valores[12],'')) est,
      coalesce(nullif(regexp_replace(coalesce(f.valores[10],''),'[^0-9.]','','g'),''),'0')::numeric total,
      coalesce((regexp_match(coalesce(f.valores[11],''),'Delivery: \$([0-9.]+)'))[1],'0')::numeric deliv,
      coalesce(nullif(substring(f.valores[11] from '\(([0-9.]+)\s*km\)'),'')::numeric,0) km,
      f.valores[11] ~ 'Delivery: \$' con_env,
      (regexp_match(coalesce(f.valores[11],''),'Referido: ([A-Z0-9]{4,12})'))[1] ref
    from mt.filas f where f.hoja='Pedidos' and f.fila>1 and coalesce(f.valores[5],'')='pedido'
      and coalesce(f.valores[3],'') ~ '^\d{4}-\d{2}-\d{2}$' and (f.valores[3])::date between d1 and d2;
  alter table _p add column plat numeric;
  update _p set plat = case when est like 'entregado%' and con_env then mt.tarifa_calc(km,'cli')-mt.tarifa_calc(km,'moto') else 0 end;

  -- 1) cada negocio
  for r in select p.negocio, coalesce(n.nombre,p.negocio) nombre, n.email, count(*) ped, count(*) filter (where est like 'entregado%') ent,
      count(*) filter (where est ~ 'cancel|rechaz') can, coalesce(sum(total) filter (where est like 'entregado%'),0) vend,
      coalesce(sum(deliv) filter (where est like 'entregado%'),0) env
    from _p p left join mt.negocios n on n.id=p.negocio group by p.negocio, n.nombre, n.email loop
    insert into mt.informes values(d1,'negocio',r.negocio,to_jsonb(r)) on conflict (semana,tipo,clave) do update set datos=excluded.datos, creado=now();
    if p_enviar and coalesce(r.email,'')<>'' then
      html := cab||'<h2 style="margin:0 0 6px">'||r.nombre||'</h2><p>Tu semana del '||to_char(d1,'DD/MM/YYYY')||' al '||to_char(d2,'DD/MM/YYYY')||':</p>'||
        '<table style="border-collapse:collapse;width:100%">'||
        '<tr><td>Pedidos</td><td align="right"><b>'||r.ped||'</b></td></tr><tr><td>Entregados</td><td align="right"><b>'||r.ent||'</b></td></tr>'||
        '<tr><td>Cancelados o rechazados</td><td align="right">'||r.can||'</td></tr><tr><td>Vendido (entregados)</td><td align="right"><b>'||mt.dinero(r.vend)||'</b></td></tr>'||
        '<tr><td>Delivery cobrado</td><td align="right">'||mt.dinero(r.env)||'</td></tr></table>'||pie;
      insert into mt.correos(negocio,para,asunto,texto,html) values(r.negocio,r.email,'Burda de hambre · Tu semana en '||r.nombre,
        r.nombre||': '||r.ped||' pedidos, '||r.ent||' entregados, vendido '||mt.dinero(r.vend)||' ('||to_char(d1,'DD/MM')||' al '||to_char(d2,'DD/MM')||').',html);
      n_mail := n_mail+1;
    end if;
  end loop;

  -- 2) cada referido (parte del kilometraje + combos)
  for r in with k as (select ref, count(*) filter (where est like 'entregado%') ped, coalesce(sum(plat/2),0) km_gan from _p where ref is not null group by ref),
      c as (select v.codigo ref, count(*) ventas, coalesce(sum(v.pago_afiliado),0) combos from public.ventas v where v.fecha between d1 and d2 and v.estado not ilike '%cancel%' group by v.codigo)
    select coalesce(k.ref,c.ref) codigo, a.nombre, d.correo, coalesce(k.ped,0) ped, round(coalesce(k.km_gan,0),2) km_gan, coalesce(c.ventas,0) ventas, round(coalesce(c.combos,0),2) combos
    from k full join c on c.ref=k.ref left join public.afiliados a on a.codigo=coalesce(k.ref,c.ref) left join public.afiliados_datos d on d.codigo=coalesce(k.ref,c.ref) loop
    insert into mt.informes values(d1,'referido',r.codigo,to_jsonb(r)) on conflict (semana,tipo,clave) do update set datos=excluded.datos, creado=now();
    if p_enviar and coalesce(r.correo,'')<>'' then
      html := cab||'<h2 style="margin:0 0 6px">Hola, '||coalesce(split_part(trim(r.nombre),' ',1),'')||'</h2><p>Tu semana del '||to_char(d1,'DD/MM/YYYY')||' al '||to_char(d2,'DD/MM/YYYY')||':</p>'||
        '<table style="border-collapse:collapse;width:100%"><tr><td>Pedidos entregados de tus clientes</td><td align="right"><b>'||r.ped||'</b></td></tr>'||
        '<tr><td>Tu parte del delivery</td><td align="right"><b>'||mt.dinero(r.km_gan)||'</b></td></tr><tr><td>Combos vendidos</td><td align="right">'||r.ventas||'</td></tr>'||
        '<tr><td>Tu comisión por combos</td><td align="right"><b>'||mt.dinero(r.combos)||'</b></td></tr><tr><td><b>Total de la semana</b></td><td align="right"><b>'||mt.dinero(r.km_gan+r.combos)||'</b></td></tr></table>'||pie;
      insert into mt.correos(negocio,para,asunto,texto,html) values('',r.correo,'Burda de hambre · Tus ganancias de la semana',
        'Tu semana: '||r.ped||' pedidos entregados, total '||mt.dinero(r.km_gan+r.combos)||'.',html);
      n_mail := n_mail+1;
    end if;
  end loop;

  -- 3) todo el sistema, para el dueño de Burda
  select jsonb_build_object('pedidos',count(*),'entregados',count(*) filter (where est like 'entregado%'),'cancelados',count(*) filter (where est ~ 'cancel|rechaz'),
    'vendido',round(coalesce(sum(total) filter (where est like 'entregado%'),0),2),'delivery',round(coalesce(sum(deliv) filter (where est like 'entregado%'),0),2),
    'plataforma',round(coalesce(sum(plat),0),2),'referidos',round(coalesce(sum(plat/2) filter (where ref is not null),0),2),
    'tuya',round(coalesce(sum(plat),0)-coalesce(sum(plat/2) filter (where ref is not null),0),2),
    'combos_ref',(select round(coalesce(sum(v.pago_afiliado),0),2) from public.ventas v where v.fecha between d1 and d2 and v.estado not ilike '%cancel%'),
    'comision_combos',(select round(coalesce(sum(v.comision),0),2) from public.ventas v where v.fecha between d1 and d2 and v.estado not ilike '%cancel%'))
    into tot from _p;
  select string_agg('<tr><td>'||coalesce(x.datos->>'nombre',x.clave)||'</td><td align="right">'||(x.datos->>'ent')||'/'||(x.datos->>'ped')||'</td><td align="right">'||mt.dinero((x.datos->>'vend')::numeric)||'</td></tr>','' order by (x.datos->>'vend')::numeric desc) into tabla from mt.informes x where x.semana=d1 and x.tipo='negocio';
  select tabla||'</table><h3>Referidos</h3><table style="border-collapse:collapse;width:100%"><tr><th align="left">Código</th><th align="right">Pedidos</th><th align="right">A pagar</th></tr>'||
    coalesce(string_agg('<tr><td>'||x.clave||' · '||coalesce(x.datos->>'nombre','')||'</td><td align="right">'||(x.datos->>'ped')||'</td><td align="right">'||mt.dinero((x.datos->>'km_gan')::numeric+(x.datos->>'combos')::numeric)||'</td></tr>',''),'<tr><td colspan="3">Sin movimiento</td></tr>')
    into tabla from mt.informes x where x.semana=d1 and x.tipo='referido';
  insert into mt.informes values(d1,'sistema','todo',tot) on conflict (semana,tipo,clave) do update set datos=excluded.datos, creado=now();
  if p_enviar and coalesce(yo,'')<>'' then
    html := cab||'<h2 style="margin:0 0 6px">Todo el sistema</h2><p>Semana del '||to_char(d1,'DD/MM/YYYY')||' al '||to_char(d2,'DD/MM/YYYY')||'</p>'||
      '<table style="border-collapse:collapse;width:100%">'||
      '<tr><td>Pedidos</td><td align="right"><b>'||(tot->>'pedidos')||'</b></td></tr><tr><td>Entregados</td><td align="right"><b>'||(tot->>'entregados')||'</b></td></tr>'||
      '<tr><td>Cancelados o rechazados</td><td align="right">'||(tot->>'cancelados')||'</td></tr><tr><td>Vendido por los negocios</td><td align="right">'||mt.dinero((tot->>'vendido')::numeric)||'</td></tr>'||
      '<tr><td>Delivery cobrado</td><td align="right">'||mt.dinero((tot->>'delivery')::numeric)||'</td></tr><tr><td>Plataforma por kilometraje</td><td align="right">'||mt.dinero((tot->>'plataforma')::numeric)||'</td></tr>'||
      '<tr><td>Parte de referidos (km)</td><td align="right">'||mt.dinero((tot->>'referidos')::numeric)||'</td></tr><tr><td>Comisión por combos</td><td align="right">'||mt.dinero((tot->>'comision_combos')::numeric)||'</td></tr>'||
      '<tr><td>A referidos por combos</td><td align="right">'||mt.dinero((tot->>'combos_ref')::numeric)||'</td></tr>'||
      '<tr><td><b>Tu ganancia</b></td><td align="right"><b>'||mt.dinero((tot->>'tuya')::numeric+(tot->>'comision_combos')::numeric-(tot->>'combos_ref')::numeric)||'</b></td></tr></table>'||
      '<h3>Negocios</h3><table style="border-collapse:collapse;width:100%"><tr><th align="left">Negocio</th><th align="right">Entregados</th><th align="right">Vendido</th></tr>'||
      coalesce(tabla,'<tr><td colspan="3">Sin movimiento</td></tr></table>')||'</table>'||pie;
    insert into mt.correos(negocio,para,asunto,texto,html) values('',yo,'Burda de hambre · Resumen de todo el sistema ('||to_char(d1,'DD/MM')||' al '||to_char(d2,'DD/MM')||')',
      'Semana: '||(tot->>'pedidos')||' pedidos, tu ganancia '||mt.dinero((tot->>'tuya')::numeric+(tot->>'comision_combos')::numeric-(tot->>'combos_ref')::numeric)||'.',html);
    n_mail := n_mail+1;
  end if;
  delete from mt.informes where semana < lunes - 364;
  return jsonb_build_object('ok',true,'desde',d1,'hasta',d2,'correos',n_mail,'sistema',tot);
end $f$;
revoke all on function mt.informe_semanal(date,boolean) from public, anon, authenticated;
select cron.schedule('bdh-informe-semanal','20 8 * * 1',$$select mt.informe_semanal()$$);
select cron.schedule('bdh-cierres-marcar','35 8 * * 1',$$update mt.cierres set enviado=now() where enviado is null$$);
