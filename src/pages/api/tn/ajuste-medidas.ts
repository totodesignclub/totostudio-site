import type { APIRoute } from 'astro';
import { createHash } from 'node:crypto';

export const prerender = false;

// TEMPORAL: ajusta las medidas de envío de ovillos y madejas de Más Lanas al paquete compactado.
// Uso: ?key=...&modo=vista (solo lectura) o &modo=aplicar. Borrar cuando termine el ajuste.
const KEY_SHA = 'f71817681c42d03a162eec4ec022d671bdfe6f58f6e321cbaebeda89d47e7465';
const OBJETIVO: Record<string, { width: number; height: number; depth: number }> = {
  '0.100': { width: 12, height: 8, depth: 12 },
  '0.150': { width: 12, height: 12, depth: 12 },
};
const NOMBRE = /ovillo|madeja/i;

const json = (data: unknown, status = 200) =>
  new Response(JSON.stringify(data, null, 2), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } });
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
const vol = (w: number, h: number, d: number) => w * h * d;

export const GET: APIRoute = async ({ url }) => {
  const key = url.searchParams.get('key') ?? '';
  if (createHash('sha256').update(key).digest('hex') !== KEY_SHA) return json({ error: 'Clave inválida' }, 403);
  const token = process.env.TN_TOKEN_MASLANAS;
  const store = process.env.TN_STORE_MASLANAS;
  if (!token || !store) return json({ error: 'Faltan las variables TN_TOKEN_MASLANAS / TN_STORE_MASLANAS en Vercel' }, 500);
  const modo = url.searchParams.get('modo') === 'aplicar' ? 'aplicar' : 'vista';
  const base = `https://api.tiendanube.com/v1/${store}`;
  const headers = { Authentication: `bearer ${token}`, 'User-Agent': 'Gestion Toto&Co (dev@toto-co.com)', 'Content-Type': 'application/json' };

  // 1. Leer productos y armar el plan.
  type Cambio = { id: number; antes: string; despues: string; width: number; height: number; depth: number };
  const plan: { id: number; nombre: string; cambios: Cambio[] }[] = [];
  for (let page = 1; page <= 10; page++) {
    const r = await fetch(`${base}/products?per_page=200&page=${page}&fields=id,name,variants`, { headers });
    if (r.status === 404) break;
    if (!r.ok) return json({ error: 'No se pudieron leer los productos', status: r.status }, 502);
    const list = await r.json();
    for (const p of list) {
      const nombre = typeof p.name === 'object' ? p.name.es ?? Object.values(p.name)[0] : p.name;
      if (!NOMBRE.test(String(nombre))) continue;
      const cambios: Cambio[] = [];
      for (const v of p.variants ?? []) {
        const obj = OBJETIVO[Number(v.weight).toFixed(3)];
        if (!obj) continue;
        const actual = vol(Number(v.width), Number(v.height), Number(v.depth));
        if (actual > 0 && actual <= vol(obj.width, obj.height, obj.depth)) continue;
        cambios.push({ id: v.id, antes: `${v.weight} kg · ${Number(v.width)}x${Number(v.height)}x${Number(v.depth)} cm`, despues: `${obj.width}x${obj.height}x${obj.depth} cm`, ...obj });
      }
      if (cambios.length) plan.push({ id: p.id, nombre: String(nombre), cambios });
    }
    if (list.length < 200) break;
  }
  const total = plan.reduce((s, p) => s + p.cambios.length, 0);
  const resumen = plan.map((p) => ({ producto: p.nombre, id: p.id, variantes: p.cambios.length, antes: [...new Set(p.cambios.map((c) => c.antes))], despues: [...new Set(p.cambios.map((c) => c.despues))] }));
  if (modo === 'vista') return json({ modo, productos: plan.length, variantes: total, objetivo: { '100 g': '12x12x8 cm', '150 g': '12x12x12 cm' }, detalle: resumen });

  // 2. Aplicar, producto por producto, cuidando el límite de la API. Si se acaba el tiempo, se recarga el link.
  const inicio = Date.now();
  const hechos: { producto: string; variantes: number; metodo: string }[] = [];
  const errores: { producto: string; variante?: number; status: number; detalle?: string }[] = [];
  let pendientes = 0;
  for (const p of plan) {
    if (Date.now() - inicio > 40000) { pendientes += p.cambios.length; continue; }
    const body = p.cambios.map((c) => ({ id: c.id, width: c.width, height: c.height, depth: c.depth }));
    let r = await fetch(`${base}/products/${p.id}/variants`, { method: 'PATCH', headers, body: JSON.stringify(body) });
    if (r.status === 429) { await sleep(2000); r = await fetch(`${base}/products/${p.id}/variants`, { method: 'PATCH', headers, body: JSON.stringify(body) }); }
    if (r.ok) { hechos.push({ producto: p.nombre, variantes: body.length, metodo: 'lote' }); await sleep(600); continue; }
    // Si el lote no está disponible, una variante por vez.
    let ok = 0;
    for (const c of p.cambios) {
      if (Date.now() - inicio > 40000) { pendientes += 1; continue; }
      let rv = await fetch(`${base}/products/${p.id}/variants/${c.id}`, { method: 'PUT', headers, body: JSON.stringify({ width: c.width, height: c.height, depth: c.depth }) });
      if (rv.status === 429) { await sleep(2000); rv = await fetch(`${base}/products/${p.id}/variants/${c.id}`, { method: 'PUT', headers, body: JSON.stringify({ width: c.width, height: c.height, depth: c.depth }) }); }
      if (rv.ok) ok++; else errores.push({ producto: p.nombre, variante: c.id, status: rv.status, detalle: (await rv.text()).slice(0, 200) });
      await sleep(550);
    }
    hechos.push({ producto: p.nombre, variantes: ok, metodo: `una por una (lote: ${r.status})` });
  }
  return json({ modo, aplicadas: hechos.reduce((s, h) => s + h.variantes, 0), pendientes, errores, hechos, aviso: pendientes ? 'Quedaron variantes pendientes: recargá este link.' : 'Listo. Abrí el link de vista para confirmar que quedan 0.' });
};
