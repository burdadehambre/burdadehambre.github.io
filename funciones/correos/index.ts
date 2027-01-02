// Burda de hambre · envía los correos que deja la función mt en mt.correos (Crear u olvidé mi clave, etc.).
// Remitente: idealiting@gmail.com con contraseña de aplicación (secreto GMAIL_APP_PASSWORD). 2027-01-01.
import postgres from 'npm:postgres@3.4.5';
import nodemailer from 'npm:nodemailer@6.9.16';
const sql = postgres(Deno.env.get('SUPABASE_DB_URL')!, { prepare: false, max: 2, idle_timeout: 20 });
const DE = 'idealiting@gmail.com';
const BASE_VIEJA = 'https://siganprobando.github.io/alochinito/';
const BASE = 'https://burdadehambre.github.io/negocios/';
function arregla(s: string, neg: string, nombre: string) {
  s = String(s || '');
  // enlaces de la plantilla vieja → páginas de Burda de hambre con el negocio (?n=)
  s = s.replace(/https:\/\/siganprobando\.github\.io\/alochinito\/([A-Za-z0-9_\-\/\.]*)(\?[^\s"'<]*)?/g, (_m, ruta, q) => {
    const qs = q ? q + '&n=' + encodeURIComponent(neg) : '?n=' + encodeURIComponent(neg);
    return BASE + ruta + qs;
  });
  return s.split('Aló Chinito').join(nombre);
}
Deno.serve(async (req) => {
  try {
    const [{ valor }] = await sql`select valor from privado.ajustes where clave = 'correos_clave'`;
    if (!valor || req.headers.get('x-clave') !== valor) return new Response('no', { status: 401 });
    const pass = (Deno.env.get('GMAIL_APP_PASSWORD') || '').replace(/\s+/g, '');
    if (!pass) return Response.json({ ok: false, error: 'Falta GMAIL_APP_PASSWORD' });
    const tr = nodemailer.createTransport({ host: 'smtp.gmail.com', port: 465, secure: true, auth: { user: DE, pass } });
    if (new URL(req.url).searchParams.get('probar')) { await tr.verify(); return Response.json({ ok: true, smtp: 'ok' }); }
    const filas = await sql`update mt.correos c set estado = 'enviando' where c.id in (
        select id from mt.correos where estado = 'pendiente' order by id limit 10 for update skip locked)
      returning c.id, c.negocio, c.para, c.asunto, c.texto, c.html,
        coalesce((select g.nombre from mt.negocios g where g.id = c.negocio), 'Burda de hambre') as nombre`;
    let enviados = 0;
    for (const f of filas) {
      try {
        await tr.sendMail({ from: `"${f.nombre}" <${DE}>`, to: f.para, subject: arregla(f.asunto, f.negocio, f.nombre),
          text: arregla(f.texto, f.negocio, f.nombre), html: f.html ? arregla(f.html, f.negocio, f.nombre) : undefined });
        await sql`update mt.correos set estado = 'enviado' where id = ${f.id}`; enviados++;
      } catch (e) {
        await sql`update mt.correos set estado = ${'error: ' + String((e as Error)?.message || e).slice(0, 180)} where id = ${f.id}`;
      }
    }
    return Response.json({ ok: true, enviados, total: filas.length });
  } catch (e) {
    return Response.json({ ok: false, error: String((e as Error)?.message || e).slice(0, 200) });
  }
});
