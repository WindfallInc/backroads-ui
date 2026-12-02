import { readFile } from 'node:fs/promises';

const source = await readFile(new URL('../../src/less/plugins/grid.less', import.meta.url), 'utf8');
const spanList = /^@orca-span-names:\s*([^;]+);/m.exec(source);
if (!spanList) throw new Error('Orca span names were not found');
export const spans = spanList[1].split(',').map(name => name.trim());
export const tracks = [...source.matchAll(/&\.(-[a-z]+) \{ --orca-tracks: (\d+);/g)]
    .map(([,name,count]) => ({name,count}));
export const gaps = [...source.matchAll(/&\.(-gap-\d+)\s+\{ gap: ([^;]+);/g)]
    .map(([,name,value]) => ({name,value}));
