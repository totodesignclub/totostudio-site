import { defineMiddleware } from 'astro:middleware';
import { COOKIE, verificar, esAdmin } from './lib/auth';

const PUBLICAS = ['/admin/login', '/admin/verify'];
const FORMULARIO = /^(application\/x-www-form-urlencoded|multipart\/form-data|text\/plain)/i;

// Protección contra envíos de formularios desde otros sitios (CSRF). Reemplaza a security.checkOrigin de Astro,
// que en los previews de Vercel compara contra la URL interna del deploy y rechaza formularios legítimos.
// Compara el Origin del navegador con el host real de la petición; si el Origin no viene (o es "null"),
// acepta solo lo que el navegador marca como mismo sitio.
function mismoSitio(req: Request): boolean {
  const h = req.headers;
  const host = (h.get('x-forwarded-host') ?? h.get('host') ?? '').split(',')[0].trim().toLowerCase();
  const origin = h.get('origin');
  if (origin && origin !== 'null') {
    try { return new URL(origin).host.toLowerCase() === host; } catch { return false; }
  }
  return h.get('sec-fetch-site') === 'same-origin';
}

export const onRequest = defineMiddleware(async (ctx, next) => {
  const { pathname } = ctx.url;
  const metodo = ctx.request.method;
  if (!['GET', 'HEAD', 'OPTIONS'].includes(metodo) && FORMULARIO.test(ctx.request.headers.get('content-type') ?? '') && !mismoSitio(ctx.request)) {
    return new Response('Formulario rechazado: no viene de este sitio.', { status: 403 });
  }
  if (!pathname.startsWith('/admin')) return next();

  const email = verificar(ctx.cookies.get(COOKIE)?.value, 'sesion');
  ctx.locals.email = email;
  ctx.locals.admin = email ? esAdmin(email) : false;

  if (!email && !PUBLICAS.some((p) => pathname === p || pathname === p + '/')) {
    return ctx.redirect('/admin/login');
  }
  const res = await next();
  res.headers.set('Cache-Control', 'private, no-store');
  res.headers.set('X-Robots-Tag', 'noindex, nofollow');
  // same-origin: no le pasa la URL a sitios externos, pero deja que los formularios propios manden su origen.
  res.headers.set('Referrer-Policy', 'same-origin');
  return res;
});
