import { Parser } from 'htmlparser2';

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
        for (const hit of Object.values(attributes).flatMap(value => [...value.matchAll(/(?:^|\$store\.)(br[A-Z]\w*)(?:\b|\()/g)])) {
            providers.add(hit[1]);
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
