import type { APIRoute } from 'astro';
import { clientesConMarca, paraIA } from '../../lib/marcas';

export const getStaticPaths = () => clientesConMarca().map((cliente) => ({ params: { cliente } }));

export const GET: APIRoute = ({ params, site }) => {
  const url = new URL(`/marca/${params.cliente}`, site).href;
  return new Response(paraIA(params.cliente!, url), {
    headers: { 'Content-Type': 'text/markdown; charset=utf-8' },
  });
};
