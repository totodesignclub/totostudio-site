// Ficha de cada cliente (marca, plan, elementos en gestión), guardada en la metadata del cliente en Rebill.
// Así no hace falta una base de datos: Rebill es la fuente de verdad de clientes, planes y pagos.
import { rb, modoDemo, ErrorRebill } from './rebill';
import { planesMensuales, elementosGestion, precioPlan } from '../data/site';

export type Periodo = 'mensual' | 'trimestral';
export type Ficha = {
  email: string; nombre: string; marca: string;
  plan: string; periodo: Periodo; elementos: string[]; customerId?: string;
};

const K = { marca: 'toto_marca', plan: 'toto_plan', periodo: 'toto_periodo', elementos: 'toto_elementos' };
export const planValido = (p: string) => planesMensuales.some((x) => x.id === p);
const elementoValido = (e: string) => elementosGestion.some((x) => x.clave === e);

function aFicha(c: any): Ficha | null {
  const m = c?.metadata ?? {};
  if (!m[K.marca]) return null;
  return {
    email: String(c.email).toLowerCase(),
    nombre: [c.firstName, c.lastName].filter((x) => x && x !== '-').join(' '),
    marca: String(m[K.marca]),
    plan: planValido(m[K.plan]) ? m[K.plan] : '',
    periodo: m[K.periodo] === 'trimestral' ? 'trimestral' : 'mensual',
    elementos: String(m[K.elementos] ?? '').split(',').filter(elementoValido),
    customerId: c.id,
  };
}

async function clienteRebill(email: string): Promise<any | null> {
  const r = await rb<{ records?: any[] }>('/v3/customers/search', {
    method: 'POST', body: { pagination: { limit: 10, offset: 0 }, filters: { email } },
  });
  // El filtro de mail es parcial: nos quedamos solo con la coincidencia exacta.
  return (r?.records ?? []).find((c) => String(c.email).toLowerCase() === email.toLowerCase()) ?? null;
}

export async function fichaDe(email: string): Promise<Ficha | null> {
  if (modoDemo()) return DEMO.get(email.toLowerCase()) ?? null;
  return aFicha(await clienteRebill(email));
}

export async function listarFichas(): Promise<Ficha[]> {
  let out: Ficha[] = [];
  if (modoDemo()) out = [...DEMO.values()];
  else {
    for (let offset = 0; offset < 1000; offset += 100) {
      const r = await rb<{ records?: any[]; pagination?: { hasNextPage?: boolean } }>('/v3/customers/search', {
        method: 'POST', body: { pagination: { limit: 100, offset } },
      });
      for (const c of r?.records ?? []) { const f = aFicha(c); if (f) out.push(f); }
      if (!r?.pagination?.hasNextPage) break;
    }
  }
  return out.sort((a, b) => a.marca.localeCompare(b.marca, 'es'));
}

export async function guardarFicha(f: Omit<Ficha, 'customerId'>): Promise<void> {
  const email = f.email.toLowerCase();
  if (modoDemo()) { DEMO.set(email, { ...f, email }); return; }
  // Rebill no acepta números en nombre y apellido.
  const partes = f.nombre.replace(/\d/g, '').trim().split(/\s+/).filter(Boolean);
  const firstName = partes[0] ?? f.marca.replace(/\d/g, '').trim() ?? 'Cliente';
  const lastName = partes.slice(1).join(' ') || '-';
  const meta = { [K.marca]: f.marca, [K.plan]: f.plan, [K.periodo]: f.periodo, [K.elementos]: f.elementos.join(',') };
  const existente = await clienteRebill(email);
  if (existente) {
    // PATCH reemplaza toda la metadata: se conservan las claves que no son nuestras.
    await rb(`/v3/customers/${existente.id}`, {
      method: 'PATCH', body: { firstName, lastName, metadata: { ...(existente.metadata ?? {}), ...meta } },
    });
  } else {
    await rb('/v3/customers', { method: 'POST', body: { firstName, lastName, email, metadata: meta } });
  }
}

// ── Planes en Rebill ─────────────────────────────────────────
// Un plan de Rebill por cada plan y período (6 en total), identificado por metadata toto_plan = "destacate-mensual".
export type PlanRebill = {
  clave: string; nombre: string; monto: number; frecuencia: number; rebill?: { id: string; monto: number };
};

export function planesEsperados(): PlanRebill[] {
  return planesMensuales.flatMap((p) => (['mensual', 'trimestral'] as Periodo[]).map((periodo) => ({
    clave: `${p.id}-${periodo}`,
    nombre: `${p.nombre} · ${periodo === 'mensual' ? 'Mensual' : 'Trimestral'}`,
    monto: precioPlan(p.usd, periodo),
    frecuencia: periodo === 'mensual' ? 1 : 3,
  })));
}

const montoArs = (p: any) => Number((p?.prices ?? []).find((x: any) => x.currency === 'ARS')?.amount ?? NaN);

export async function estadoPlanes(): Promise<PlanRebill[]> {
  const esperados = planesEsperados();
  if (modoDemo()) return esperados.map((e) => ({ ...e, rebill: { id: `pln_demo_${e.clave}`, monto: e.monto } }));
  const r = await rb<{ records?: any[] }>('/v3/plans/search', {
    method: 'POST', body: { pagination: { limit: 100, offset: 0 }, filters: { status: ['active'] } },
  });
  const actuales = new Map<string, any>();
  for (const p of r?.records ?? []) {
    const k = p?.metadata?.toto_plan;
    if (k && !actuales.has(k)) actuales.set(k, p);
  }
  return esperados.map((e) => {
    const p = actuales.get(e.clave);
    return p ? { ...e, rebill: { id: p.id, monto: montoArs(p) } } : e;
  });
}

// Crea los planes que faltan y actualiza el precio de los que cambiaron (por ejemplo, por el tipo de cambio).
// Las suscripciones activas conservan su precio: Rebill no las modifica al editar el plan.
export async function sincronizarPlanes(): Promise<{ creados: number; actualizados: number }> {
  if (modoDemo()) return { creados: 0, actualizados: 0 };
  let creados = 0, actualizados = 0;
  for (const e of await estadoPlanes()) {
    const prices = [{ amount: e.monto, currency: 'ARS', isDefault: true }];
    if (!e.rebill) {
      await rb('/v3/plans', { method: 'POST', body: {
        name: [{ language: 'es', text: e.nombre }],
        frequency: { period: 'month', count: e.frecuencia },
        prices, status: 'active', metadata: { toto_plan: e.clave },
      } });
      creados++;
    } else if (e.rebill.monto !== e.monto) {
      await rb(`/v3/plans/${e.rebill.id}`, { method: 'PUT', body: { prices } });
      actualizados++;
    }
  }
  return { creados, actualizados };
}

// Link de pago del plan del cliente, con su mail precargado. Al pagar, Rebill crea la suscripción.
export async function linkSuscripcion(f: Ficha, origen: string): Promise<string> {
  if (modoDemo()) return 'https://pay.rebill.com/demo/suscripcion';
  const plan = (await estadoPlanes()).find((p) => p.clave === `${f.plan}-${f.periodo}`);
  if (!plan?.rebill) throw new Error(`Falta crear en Rebill el plan ${f.plan}-${f.periodo}.`);
  const fullName = /\S{2,}\s+\S{2,}/.test(f.nombre) ? f.nombre.trim() : undefined;
  const r = await rb<any>('/v3/payment-links', { method: 'POST', body: {
    title: [{ language: 'es', text: `${plan.nombre} · ${f.marca}` }],
    paymentMethods: [{ methods: ['card'], currency: 'ARS' }],
    plan: { id: plan.rebill.id },
    prefilledFields: { customer: { email: f.email, language: 'es', ...(fullName ? { fullName } : {}) } },
    metadata: { clientEmail: f.email, toto_plan: plan.clave },
    // Rebill rechaza localhost como redirección.
    ...(/^https:\/\//.test(origen) ? { redirectUrls: { approved: `${origen}/admin?pago=ok` } } : {}),
  } });
  if (!r?.url) throw new ErrorRebill(500, r, 'Rebill no devolvió la URL del link');
  return r.url;
}

const DEMO = new Map<string, Ficha>([
  ['cliente@demo.com', {
    email: 'cliente@demo.com', nombre: 'Ana López', marca: 'Más Lanas', plan: 'posicionate', periodo: 'mensual',
    elementos: ['tienda', 'gmb', 'instagram', 'meta-ads'],
  }],
]);
