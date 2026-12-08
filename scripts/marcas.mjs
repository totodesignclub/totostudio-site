// Copia el kit de marca de cada cliente desde toto-design a la web.
// La marca se produce en toto-design/clientes/<cliente>/marca/ (marca.md, tokens.json, ilustraciones/, logo/).
// Correr en local antes de commitear: `npm run marcas`. Vercel no tiene acceso a toto-design.
import { cp, mkdir, readdir, rm, stat } from 'node:fs/promises';
import { join, resolve } from 'node:path';

const raiz = resolve(import.meta.dirname, '..');
const origen = resolve(raiz, '../../toto-design/clientes');
const destino = join(raiz, 'src/marcas');

const existe = (p) => stat(p).then(() => true, () => false);

let n = 0;
for (const cliente of await readdir(origen)) {
  const kit = join(origen, cliente, 'marca');
  if (!(await existe(join(kit, 'marca.md')))) continue;
  const dest = join(destino, cliente);
  await rm(dest, { recursive: true, force: true });
  await mkdir(dest, { recursive: true });
  await cp(kit, dest, { recursive: true });
  console.log(`marca: ${cliente}`);
  n++;
}
console.log(`${n} kit(s) copiados a src/marcas/`);
