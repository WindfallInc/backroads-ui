// url=https://www.figma.com/design/LO0OKk3wyADhBLi4y05B2K/Backroads-UI?node-id=3-247
// source=src/less/plugins/buttons.less
// component=Button
import figma from 'figma';
import { escapeHtml } from './html';

const instance = figma.selectedInstance;
const tone = instance.getEnum('Tone', {
  Primary: '-primary -white',
  Secondary: '-secondary',
  Accent: '-accent -white',
}) ?? '-primary -white';
const disabled = instance.getPropertyValue('State') === 'Disabled';
const leading = instance.getEnum('Icon placement', { Leading: true, Trailing: false }) ?? false;
const label = escapeHtml(instance.getString('Label') ?? 'Plan your trip');
const showIcon = instance.getBoolean('Show icon') ?? true;
const iconProperty = leading ? 'Leading icon' : 'Icon';
const swapped = showIcon ? instance.getInstanceSwap(iconProperty) : undefined;
const defaultIcon = leading
  ? figma.code`<i class="arrow-left" aria-hidden="true"></i>`
  : figma.code`<img class="control-icon" src="assets/controls/${disabled || tone === '-secondary' ? 'arrow' : 'arrow-light'}.svg" alt="">`;
const icon = swapped?.hasCodeConnect?.() ? swapped.executeTemplate().example : defaultIcon;
const content = showIcon ? (leading ? figma.code`${icon} ${label}` : figma.code`${label} ${icon}`) : label;

export default {
  id: 'button',
  example: figma.code`<button type="button" class="button ${tone}${showIcon ? ' -with-icon' : ''}"${disabled ? ' disabled' : ''}>${content}</button>`,
};
