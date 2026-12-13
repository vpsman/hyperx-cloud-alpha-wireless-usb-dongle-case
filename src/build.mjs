import { mkdirSync, writeFileSync } from 'node:fs';
import Manifold from 'manifold-3d';
import { design, example, layout } from './model.mjs';
import { threeMF } from './project.mjs';

const kernel = await Manifold();
kernel.setup();
const assembly = design(kernel, { ...example, audit: true });
const parts = layout(assembly);
const output = 'dist/Alpha-Slim-V2.4-A1-mini.3mf';
mkdirSync('dist', { recursive: true });
writeFileSync(output, threeMF(parts));
console.log('Wrote', output);
