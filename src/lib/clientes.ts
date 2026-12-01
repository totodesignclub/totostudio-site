// Ficha de cada cliente (marca, plan, elementos en gestión), guardada en la metadata del cliente en Rebill.
// Así no hace falta una base de datos: Rebill es la fuente de verdad de clientes, planes y pagos.
import { rb, modoDemo, ErrorRebill } from './rebill';
import { planesMensuales, elementosGestion, precioPlan, descuentoTrimestral } from '../data/site';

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
  clave: string; nombre: string; descripcion: string; monto: number; frecuencia: number;
  rebill?: { id: string; monto: number; descripcion: string };
};

// Un plan está al día en Rebill si existe y coinciden precio y descripción.
export const planAlDia = (p: PlanRebill) => !!p.rebill && p.rebill.monto === p.monto && p.rebill.descripcion === p.descripcion;

export function planesEsperados(): PlanRebill[] {
  return planesMensuales.flatMap((p) => (['mensual', 'trimestral'] as Periodo[]).map((periodo) => ({
    clave: `${p.id}-${periodo}`,
    nombre: `${p.nombre} · ${periodo === 'mensual' ? 'Mensual' : 'Trimestral'}`,
    // La bajada de /precios; en el trimestral se aclara cómo se cobra.
    descripcion: periodo === 'mensual' ? p.bajada : `${p.bajada} Se cobra cada 3 meses, con ${descuentoTrimestral}% de descuento.`,
    monto: precioPlan(p.usd, periodo),
    frecuencia: periodo === 'mensual' ? 1 : 3,
  })));
}

const textoEs = (arr: any) => (Array.isArray(arr) ? (arr.find((t: any) => t.language === 'es') ?? arr[0])?.text : '') ?? '';
const montoArs = (p: any) => Number((p?.prices ?? []).find((x: any) => x.currency === 'ARS')?.amount ?? NaN);

export async function estadoPlanes(): Promise<PlanRebill[]> {
  const esperados = planesEsperados();
  if (modoDemo()) return esperados.map((e) => ({ ...e, rebill: { id: `pln_demo_${e.clave}`, monto: e.monto, descripcion: e.descripcion } }));
  const r = await rb<{ records?: any[] }>('/v3/plans/search', {
    method: 'POST', body: { pagination: { limit: 100, offset: 0 }, filters: { status: ['active'] } },
  });
  const actuales = new Map<string, any>();
  // Se reconoce cada plan por la metadata toto_plan; si no la trae, por el nombre exacto ("Destacate · Mensual").
  // Así una segunda sincronización nunca crea duplicados.
  const porNombre = new Map(esperados.map((e) => [e.nombre, e.clave]));
  for (const p of r?.records ?? []) {
    const k = p?.metadata?.toto_plan ?? porNombre.get(textoEs(p?.name));
    if (k && !actuales.has(k)) actuales.set(k, p);
  }
  return esperados.map((e) => {
    const p = actuales.get(e.clave);
    return p ? { ...e, rebill: { id: p.id, monto: montoArs(p), descripcion: textoEs(p.description) } } : e;
  });
}

// Crea los planes que faltan y actualiza precio y descripción de los que cambiaron (por ejemplo, por el tipo de cambio).
// Las suscripciones activas conservan su precio: Rebill no las modifica al editar el plan.
export async function sincronizarPlanes(): Promise<{ creados: number; actualizados: number }> {
  if (modoDemo()) return { creados: 0, actualizados: 0 };
  let creados = 0, actualizados = 0;
  for (const e of await estadoPlanes()) {
    const prices = [{ amount: e.monto, currency: 'ARS', isDefault: true }];
    const description = [{ language: 'es', text: e.descripcion }];
    if (!e.rebill) {
      await rb('/v3/plans', { method: 'POST', body: {
        name: [{ language: 'es', text: e.nombre }], description,
        frequency: { period: 'month', count: e.frecuencia },
        prices, status: 'active', metadata: { toto_plan: e.clave },
      } });
      creados++;
    } else if (!planAlDia(e)) {
      await rb(`/v3/plans/${e.rebill.id}`, { method: 'PUT', body: { prices, description } });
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

// Cupones: no se comunican en la web; se pasan a mano a quien corresponda.
// La duración va en ciclos de cobro, por eso cada cupón se limita a un período (en el trimestral, 3 ciclos serían 9 meses).
export type CuponRebill = {
  codigo: string; nombre: string; descripcion: string; porcentaje: number; ciclos: number; periodo: Periodo;
  rebill?: { id: string; estado: string; usos: number };
};

export const cuponesEsperados = (): CuponRebill[] => [
  {
    codigo: 'EMPRENDEDOR', nombre: 'Emprendedor 30% · 3 meses',
    descripcion: '30% de descuento los primeros 3 meses', porcentaje: 30, ciclos: 3, periodo: 'mensual',
  },
];

export async function estadoCupones(): Promise<CuponRebill[]> {
  const esperados = cuponesEsperados();
  if (modoDemo()) return esperados;
  return Promise.all(esperados.map(async (e) => {
    const r = await rb<{ records?: any[] }>('/v3/coupons/search', {
      method: 'POST', body: { pagination: { limit: 10, offset: 0 }, filters: { code: e.codigo } },
    });
    const c = (r?.records ?? []).find((x: any) => String(x?.code).toUpperCase() === e.codigo && !x?.isArchived);
    return c ? { ...e, rebill: { id: c.id, estado: c.status, usos: Number(c.redemptions ?? 0) } } : e;
  }));
}

// Crea los cupones que faltan, limitados a los planes de su período. No modifica los que ya existen.
export async function crearCupones(): Promise<number> {
  if (modoDemo()) return 0;
  const planes = await estadoPlanes();
  let creados = 0;
  for (const e of await estadoCupones()) {
    if (e.rebill) continue;
    const planIds = planes.filter((p) => p.frecuencia === (e.periodo === 'mensual' ? 1 : 3)).map((p) => p.rebill?.id);
    if (!planIds.length || planIds.some((id) => !id)) throw new Error('Primero sincronizá los planes: falta alguno en Rebill.');
    try {
      await rb('/v3/coupons', { method: 'POST', body: {
        name: e.nombre, format: 'PERCENTAGE', code: e.codigo, percentage: e.porcentaje,
        description: e.descripcion, notes: 'Creado desde el admin de toto-co.com. No se publica en la web.',
        planIds, applicableCycles: e.ciclos,
      } });
      creados++;
    } catch (err) {
      // 409: ya existe con ese código (por ejemplo, archivado o creado a mano). No se pisa.
      if (!(err instanceof ErrorRebill && err.estado === 409)) throw err;
    }
  }
  return creados;
}

const DEMO = new Map<string, Ficha>([
  ['cliente@demo.com', {
    email: 'cliente@demo.com', nombre: 'Ana López', marca: 'Más Lanas', plan: 'posicionate', periodo: 'mensual',
    elementos: ['tienda', 'gmb', 'instagram', 'meta-ads'],
  }],
]);
