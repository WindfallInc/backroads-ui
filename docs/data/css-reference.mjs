// Read resolved CSS as a tree so media queries and descendant rules stay attached
// to the class they document. Less is already used to compile the examples.
import less from 'less';

export async function cssRules(css) {
    const result = [];
    function visit(rules, conditions = []) {
        for (const rule of rules) {
            if (rule.type === 'Media') {
                visit(rule.rules, [...conditions, '@media ' + rule.features.toCSS({})]);
                continue;
            }
            if (rule.type !== 'Ruleset') continue;
            const selectors = rule.selectors.map(selector => selector.toCSS({}).trim());
            const declarations = rule.rules.filter(node => node.type === 'Declaration').map(node =>
                node.name.map(part => part.value).join('') + ': ' + node.value.toCSS({}) + node.important);
            if (declarations.length) result.push({ selectors, declarations, conditions });
            visit(rule.rules, conditions);
        }
    }
    visit((await less.parse(css)).rules);
    return result;
}

export function formatRules(rules) {
    return rules.map(({ selectors, declarations, conditions }) => {
        let text = selectors.join(', ') + ' {\n' + declarations.map(value => '  ' + value + ';').join('\n') + '\n}';
        for (const condition of [...conditions].reverse()) {
            text = condition + ' {\n  ' + text.replaceAll('\n', '\n  ') + '\n}';
        }
        return text;
    }).join('\n');
}
