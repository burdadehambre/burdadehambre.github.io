create or replace function mt.total_esperado(p_neg text, p_pedido text, p_nota text, p_mesa text default '')
returns jsonb language plpgsql stable security definer set search_path to '' as $$
declare
  prods jsonb; ln text; m text[]; cant int; nom text; pr jsonb; unit numeric; items numeric := 0; raro text := '';
  refc text; combo text; pcod numeric; env_nota numeric; env_min numeric; loc text[]; cli text[]; km numeric;
begin
  select datos::jsonb->'productos' into prods from mt.lecturas where negocio=p_neg and clave='menu';
  if prods is null then return jsonb_build_object('ok',false,'raro','sin menú'); end if;
  refc := (regexp_match(coalesce(p_nota,''),'Referido: ([A-Z0-9]{4,12})'))[1];
  if refc is not null and exists(select 1 from public.afiliados a where a.codigo=refc and a.activo) then
    select lower(trim(e.combo)), e.precio_codigo into combo, pcod from public.empresas e where e.id=p_neg and e.activo;
  end if;
  foreach ln in array regexp_split_to_array(coalesce(p_pedido,''), E'\n') loop
    continue when trim(ln)='';
    m := regexp_match(ln,'^\s*(\d{1,3})\s*x\s+(.+?)\s*$');
    if m is null then raro := raro||' «'||left(ln,40)||'»'; continue; end if;
    cant := m[1]::int; nom := lower(trim(m[2]));
    select x into pr from jsonb_array_elements(prods) x where lower(trim(x->>'nombre'))=nom limit 1;
    if pr is null then raro := raro||' «'||left(m[2],40)||'»'; continue; end if;
    unit := nullif(regexp_replace(coalesce(pr->>'precio',''),'[^0-9.]','','g'),'')::numeric;
    if unit is null then raro := raro||' «'||left(m[2],40)||'»'; continue; end if;
    if combo is not null and nom=combo and pcod is not null then unit := least(unit,pcod); end if;
    items := items + cant*unit;
  end loop;
  env_nota := nullif(regexp_replace(coalesce((regexp_match(coalesce(p_nota,''),'Delivery: \$([0-9.]+)'))[1],''),'[^0-9.]','','g'),'')::numeric;
  if env_nota is not null and coalesce(p_mesa,'')='' then
    select regexp_match(coalesce(ajustes->>'local',''),'(-?\d+\.\d+)\s*,\s*(-?\d+\.\d+)') into loc from mt.negocios where id=p_neg;
    cli := regexp_match(coalesce(p_nota,''),'Dirección: (-?\d+\.\d+)\s*,\s*(-?\d+\.\d+)');
    if loc is not null and cli is not null then
      km := 6371*2*asin(sqrt(power(sin(radians(cli[1]::numeric-loc[1]::numeric)/2),2)+cos(radians(loc[1]::numeric))*cos(radians(cli[1]::numeric))*power(sin(radians(cli[2]::numeric-loc[2]::numeric)/2),2)));
      env_min := mt.tarifa_calc(round(km::numeric,2),'cli');
    end if;
  end if;
  return jsonb_build_object('ok',raro='','raro',nullif(trim(raro),''),'items',round(items,2),'env_nota',env_nota,'env_min',env_min,'km_recto',round(km::numeric,2),
    'total',round(items+greatest(coalesce(env_nota,0),coalesce(env_min,0)),2));
end $$;
revoke all on function mt.total_esperado(text,text,text,text) from public, anon, authenticated;
create or replace function mt.revisar_total_pedido() returns trigger language plpgsql security definer set search_path to '' as $$
declare enc text[]; iT int; iP int; iTo int; iNo int; iM int; e jsonb; env numeric; tot numeric; nota text;
begin
  if new.hoja<>'Pedidos' or new.fila<=1 then return new; end if;
  select valores into enc from mt.filas where negocio=new.negocio and hoja='Pedidos' and fila=1;
  if enc is null then return new; end if;
  iT:=array_position(enc,'Tipo'); iP:=array_position(enc,'Pedido'); iTo:=array_position(enc,'Total'); iNo:=array_position(enc,'Nota'); iM:=array_position(enc,'Mesa');
  if iT is null or iP is null or iTo is null or iNo is null or coalesce(new.valores[iT],'')<>'pedido' then return new; end if;
  begin
    e := mt.total_esperado(new.negocio,new.valores[iP],new.valores[iNo],coalesce(new.valores[iM],''));
  exception when others then return new;  -- nunca bloquear un pedido por un error de la revisión
  end;
  nota := coalesce(new.valores[iNo],'');
  if not coalesce((e->>'ok')::boolean,false) then
    new.valores[iNo] := left(nota||' · ⚠️ Revisar total: producto no reconocido'||coalesce(' '||(e->>'raro'),''),600);
    return new;
  end if;
  tot := nullif(regexp_replace(coalesce(new.valores[iTo],''),'[^0-9.]','','g'),'')::numeric;
  env := (e->>'env_min')::numeric;
  if env is not null and (e->>'env_nota') is not null and (e->>'env_nota')::numeric < env - 0.009 then
    nota := regexp_replace(nota,'Delivery: \$[0-9.]+','Delivery: $'||to_char(env,'FM990.00'));
  end if;
  if tot is null or tot < (e->>'total')::numeric - 0.009 then
    new.valores[iTo] := to_char((e->>'total')::numeric,'FM99990.00');
    nota := nota||' · ⚠️ Total corregido por el sistema (el teléfono mandó $'||coalesce(to_char(tot,'FM99990.00'),'?')||')';
  end if;
  new.valores[iNo] := left(nota,600);
  return new;
end $$;
drop trigger if exists revisar_total on mt.filas;
create trigger revisar_total before insert on mt.filas for each row execute function mt.revisar_total_pedido();
