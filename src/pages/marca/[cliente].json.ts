import type { APIRoute } from 'astro';
import { clientesConMarca, tokens } from '../../lib/marcas';

export const getStaticPaths = () => clientesConMarca().map((cliente) => ({ params: { cliente } }));

export const GET: APIRoute = ({ params }) =>
  new Response(JSON.stringify(tokens(params.cliente!), null, 2), {
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });
