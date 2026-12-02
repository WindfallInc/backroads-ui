import { cp, mkdir } from 'node:fs/promises';

const destination = new URL('../dist/assets/', import.meta.url);
await mkdir(destination, { recursive: true });
await cp(new URL('../src/assets/', import.meta.url), destination, { recursive: true });
await cp(new URL('../src/licenses/', import.meta.url), new URL('../dist/js/licenses/', import.meta.url), { recursive: true });
