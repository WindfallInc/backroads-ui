// url=https://www.figma.com/design/LO0OKk3wyADhBLi4y05B2K/Backroads-UI?node-id=3-522
// source=src/less/plugins/fields.less
// component=Select field
import figma from 'figma';
import { escapeHtml } from './html';

const instance = figma.selectedInstance;
const state = instance.getEnum('State', {
  Empty: 'empty',
  Focus: 'focus',
  Selected: 'selected',
  Expanded: 'expanded',
  Disabled: 'disabled',
});
const label = escapeHtml(instance.getString('Label') ?? 'Travel region');
const prompt = escapeHtml(instance.getString('Value') ?? 'Choose a region');
const selected = state === 'selected' || state === 'expanded'
  ? instance.getString('Selected option') || 'Central Montana'
  : '';
const regions = [...new Set(['Central Montana', 'Glacier Country', 'Southeast Montana', ...(selected ? [selected] : [])])];
const options = regions.map(region =>
  `      <option${region === selected ? ' selected' : ''}>${escapeHtml(region)}</option>`).join('\n');

export default {
  id: 'select-field',
  example: figma.code`<label class="field">
  <span class="label">${label}</span>
  <span class="field-control -select">
    <select class="input" name="region"${state === 'disabled' ? ' disabled' : ''}>
      <option value="">${prompt}</option>
${options}
    </select>
  </span>
</label>`,
};
