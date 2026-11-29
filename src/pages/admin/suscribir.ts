// El cliente toca "Activar mi plan": se crea un link de pago del plan con su mail y se lo manda a Rebill.
import type { APIRoute } from 'astro';
import { fichaDe, linkSuscripcion } from '../../lib/clientes';
import { origenPublico } from '../../lib/auth';

export const prerender = false;

export const POST: APIRoute = async ({ locals, url, request, redirect }) => {
  const email = locals.email;
  if (!email || locals.admin) return redirect('/admin');
  try {
    const ficha = await fichaDe(email);
    if (!ficha?.plan) return redirect('/admin');
    return redirect(await linkSuscripcion(ficha, origenPublico(request, url)), 303);
  } catch (e: any) {
    console.error('suscribir', e?.estado, JSON.stringify(e?.cuerpo ?? String(e)));
    return redirect('/admin?error=pago', 303);
  }
};
