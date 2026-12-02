import { readFile, readdir } from 'node:fs/promises';
import { Parser } from 'htmlparser2';

const behaviorDir = new URL('../../src/js/', import.meta.url);
const sources = await Promise.all((await readdir(behaviorDir)).filter(file => file.endsWith('.js'))
    .map(file => readFile(new URL(file, behaviorDir), 'utf8')));
const registrations = [...sources.join('\n').matchAll(/\bAlpine\.(data|store)\(\s*['"]([\w]+)['"]/g)];
const registered = kind => new Set(registrations.filter(([,type]) => type === kind).map(([, ,name]) => name));
const providersByName = registered('data');
const storesByName = registered('store');

export function describeMarkup(html) {
    const classes = new Map();
    const elements = new Set();
    const providers = new Set();
    let usesAlpine = false;
    const parser = new Parser({ onopentag(tag, attributes) {
        if (['a','button','details','dialog','fieldset','form','input','select','textarea'].includes(tag)) {
            elements.add(tag);
        }
        if (Object.keys(attributes).some(name => name.startsWith('x-') || name.startsWith('@'))) usesAlpine = true;
        const provider = /^\s*(\w+)/.exec(attributes['x-data'] || '')?.[1];
        if (providersByName.has(provider)) providers.add(provider);
        for (const value of Object.values(attributes)) {
            for (const [,store] of value.matchAll(/\$store\.(\w+)/g)) {
                if (storesByName.has(store)) providers.add('$store.' + store);
            }
        }
        const tokens = (attributes.class || '').trim().split(/\s+/);
        const base = tokens.find(token => /^[a-z][\w-]*$/.test(token) && token !== 'active');
        if (!base) return;
        const modifiers = tokens.filter(token => /^-[\w-]+$/.test(token));
        if (!classes.has(base)) classes.set(base, new Set());
        for (const modifier of modifiers) classes.get(base).add(modifier);
    } });
    parser.end(html);
    return { classes, elements: [...elements], providers: [...providers], usesAlpine };
}
