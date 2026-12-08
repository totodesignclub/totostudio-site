// Kits de marca de clientes. Se producen en toto-design y se copian a src/marcas/ con `npm run marcas`.
import { createMarkdownProcessor } from '@astrojs/markdown-remark';
import type { ImageMetadata } from 'astro';

const textos = import.meta.glob<string>('/src/marcas/*/marca.md', { query: '?raw', import: 'default', eager: true });
const tokensArch = import.meta.glob<Tokens>('/src/marcas/*/tokens.json', { import: 'default', eager: true });
const imagenes = import.meta.glob<ImageMetadata>('/src/marcas/*/*/*.{png,jpg,jpeg,webp,svg}', {
  import: 'default',
  eager: true,
});

export type Color = { hex: string; rgb: number[]; uso: string };
export type Tokens = {
  cliente: string;
  nombre: string;
  actualizado: string;
  colores: Record<string, Color>;
  tipografia: { familia: string; fuente?: string; titulos?: { peso: number }; texto?: { peso: number } };
  instagram?: string;
  tienda?: {
    url?: string;
    buscador?: string;
    producto?: { nombre: string; precio: string; imagen: string };
    iconos?: { nombre: string; svg: string }[];
  };
  [k: string]: unknown;
};
export type Modulo = { titulo: string; id: string; md: string; pendiente: boolean };
export type Seccion = { titulo: string; id: string; modulos: Modulo[] };
export type Imagen = { nombre: string; archivo: string; src: ImageMetadata };

const slug = (s: string) =>
  s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

const carpeta = (ruta: string) => ruta.split('/')[3];

export const clientesConMarca = () => Object.keys(textos).map(carpeta);

export function textoCrudo(cliente: string) {
  return textos[`/src/marcas/${cliente}/marca.md`];
}

export function tokens(cliente: string) {
  return tokensArch[`/src/marcas/${cliente}/tokens.json`];
}

/** Imágenes de una carpeta del kit (logo, fotografia, texturas, redes, reels, anuncios, email, piezas, tienda…). */
export function galeria(cliente: string, tipo: string): Imagen[] {
  const pre = `/src/marcas/${cliente}/${tipo}/`;
  const def = tokens(cliente)?.[tipo];
  // Nombre visible: el de tokens.json (con tildes) o, si no está, el del archivo.
  const nombres = (def && typeof def === 'object' && !Array.isArray(def) ? def : {}) as Record<string, string>;
  return Object.entries(imagenes)
    .filter(([r]) => r.startsWith(pre))
    .map(([r, src]) => {
      const archivo = r.slice(pre.length).replace(/\.[^.]+$/, '');
      const nombre = typeof nombres[archivo] === 'string' ? nombres[archivo] : archivo.replace(/-/g, ' ');
      return { nombre, archivo, src };
    })
    .sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'));
}

/** Texto sin el frontmatter. */
function cuerpo(md: string) {
  return md.replace(/^---[\s\S]*?---\s*/, '');
}

/** Lee el kit: secciones (##) y módulos (###). */
export async function leerMarca(cliente: string) {
  const crudo = cuerpo(textoCrudo(cliente));
  const proc = await createMarkdownProcessor();
  const html = async (s: string) => (await proc.render(s.trim())).code;

  const secciones: Seccion[] = [];
  let sec: Seccion | undefined;
  let mod: { titulo: string; lineas: string[] } | undefined;
  const cerrarModulo = () => {
    if (mod && sec) sec.modulos.push({ titulo: mod.titulo, id: slug(mod.titulo), md: mod.lineas.join('\n'), pendiente: false });
    mod = undefined;
  };
  for (const l of crudo.split(/\r?\n/)) {
    if (l.startsWith('## ')) {
      cerrarModulo();
      sec = { titulo: l.slice(3).trim(), id: slug(l.slice(3)), modulos: [] };
      secciones.push(sec);
    } else if (l.startsWith('### ')) {
      cerrarModulo();
      mod = { titulo: l.slice(4).trim(), lineas: [] };
    } else if (mod) mod.lineas.push(l);
  }
  cerrarModulo();

  for (const s of secciones)
    for (const m of s.modulos) {
      const texto = m.md.trim();
      m.pendiente = /^A confirmar/.test(texto) || /^No aplica/.test(texto);
      // Los colores se muestran como muestras: la tabla queda solo en el .md para IAs.
      m.md = await html(m.id === 'colores' ? texto.replace(/^\|.*\|\s*$/gm, '') : texto);
    }

  return { secciones, tokens: tokens(cliente), galeria: (c: string) => galeria(cliente, c) };
}

/** Versión para IAs: el manual completo más los datos. */
export function paraIA(cliente: string) {
  const { tienda, ...datos } = tokens(cliente);
  // Los SVG de los íconos no aportan a una IA: van solo los nombres.
  const t = { ...datos, tienda: tienda && { ...tienda, iconos: tienda.iconos?.map((i) => i.nombre) } };
  return [
    cuerpo(textoCrudo(cliente)).trim(),
    '---',
    'Lo que dice "A confirmar" todavía no está definido: no lo inventes.',
    '## Datos',
    '```json\n' + JSON.stringify(t, null, 2) + '\n```',
    '',
  ].join('\n\n');
}

/** true si el color es claro (el texto encima va oscuro). */
export function esClaro(hex: string) {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((c) =>
    c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4,
  );
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.4;
}

/** Color de un rol (fondo, acento, tinta…) según tokens.roles, con un valor por defecto. */
export function rol(t: Tokens, nombre: string, defecto: string) {
  const roles = (t.roles ?? {}) as Record<string, string>;
  return t.colores[roles[nombre]]?.hex ?? defecto;
}
