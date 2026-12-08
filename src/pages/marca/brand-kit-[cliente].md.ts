import type { APIRoute } from 'astro';
import { clientesConMarca, paraIA } from '../../lib/marcas';

// Kit de marca en texto, para pasarle a una IA: /marca/brand-kit-<cliente>.md
export const getStaticPaths = () => clientesConMarca().map((cliente) => ({ params: { cliente } }));

export const GET: APIRoute = ({ params }) =>
  new Response(paraIA(params.cliente!), { headers: { 'Content-Type': 'text/markdown; charset=utf-8' } });
