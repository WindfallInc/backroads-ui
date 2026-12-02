import Alpine from 'alpinejs';
import { registerBackroads } from './js/register.js';

// Standalone entry for static sites. Pilot apps can import registerBackroads instead.
registerBackroads(Alpine);
window.Alpine = Alpine;
Alpine.start();
