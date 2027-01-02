-- 2027-01-01: cada correo nuevo en mt.correos despierta la función «correos» (y un repaso cada 5 min por si acaso).
create or replace function privado.correos_despertar() returns void language plpgsql security definer
 set search_path to 'public','extensions','privado' as $f$
begin
  perform net.http_post(url := 'https://bqyznlqpengcsvniuybq.supabase.co/functions/v1/correos',
    headers := jsonb_build_object('x-clave', (select valor from privado.ajustes where clave='correos_clave'), 'Content-Type','application/json'),
    body := '{}'::jsonb);
end $f$;
create or replace function privado.correos_tg() returns trigger language plpgsql security definer
 set search_path to 'public','extensions','privado' as $f$
begin perform privado.correos_despertar(); return null; end $f$;
drop trigger if exists correos_enviar on mt.correos;
create trigger correos_enviar after insert on mt.correos for each statement execute function privado.correos_tg();
select cron.schedule('correos-repaso', '*/5 * * * *', $$ select privado.correos_despertar() where exists(select 1 from mt.correos where estado='pendiente') $$);
