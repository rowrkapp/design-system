/* ============================================================
   Design System — Main Entry Point
   Auto-initializing bundle. Import this to get everything.
   ============================================================ */

// Core
export { DSBasePlugin, DSPluginRegistry, DSUtils, DSKeyboard } from './core.js';

// Plugins
export { DSAccordion } from './plugins/accordion.js';
export { DSCollapse } from './plugins/collapse.js';
export { DSDropdown } from './plugins/dropdown.js';
export { DSModal, DSOffcanvas } from './plugins/modal.js';
export { DSTabs } from './plugins/tabs.js';
export { DSTooltip } from './plugins/tooltip.js';
export { DSCarousel } from './plugins/carousel.js';
export { DSStepper } from './plugins/stepper.js';
export { DSInputNumber } from './plugins/input-number.js';
export { DSTogglePassword } from './plugins/toggle-password.js';
export { DSStrongPassword } from './plugins/strong-password.js';
export { DSRemoveElement } from './plugins/remove-element.js';
export { DSThemeSwitch } from './plugins/theme-switch.js';
export { DSScrollspy } from './plugins/scrollspy.js';
export { DSPinInput } from './plugins/pin-input.js';
export { DSTextareaAutoHeight } from './plugins/textarea-auto-height.js';
export { DSToast } from './plugins/toast.js';

// Register & auto-init
import { DSPluginRegistry } from './core.js';
import { DSAccordion } from './plugins/accordion.js';
import { DSCollapse } from './plugins/collapse.js';
import { DSDropdown } from './plugins/dropdown.js';
import { DSModal, DSOffcanvas } from './plugins/modal.js';
import { DSTabs } from './plugins/tabs.js';
import { DSTooltip } from './plugins/tooltip.js';
import { DSCarousel } from './plugins/carousel.js';
import { DSStepper } from './plugins/stepper.js';
import { DSInputNumber } from './plugins/input-number.js';
import { DSTogglePassword } from './plugins/toggle-password.js';
import { DSStrongPassword } from './plugins/strong-password.js';
import { DSRemoveElement } from './plugins/remove-element.js';
import { DSThemeSwitch } from './plugins/theme-switch.js';
import { DSScrollspy } from './plugins/scrollspy.js';
import { DSPinInput } from './plugins/pin-input.js';
import { DSTextareaAutoHeight } from './plugins/textarea-auto-height.js';

const ALL_PLUGINS = [
  DSAccordion,
  DSCollapse,
  DSDropdown,
  DSModal,
  DSOffcanvas,
  DSTabs,
  DSTooltip,
  DSCarousel,
  DSStepper,
  DSInputNumber,
  DSTogglePassword,
  DSStrongPassword,
  DSRemoveElement,
  DSThemeSwitch,
  DSScrollspy,
  DSPinInput,
  DSTextareaAutoHeight,
];

ALL_PLUGINS.forEach(P => DSPluginRegistry.register(P));

/** Auto-init on DOM ready */
function init() {
  DSPluginRegistry.autoInit();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}

/**
 * Re-initialize (useful for SPAs after route changes).
 * Call DesignSystem.reinit() or DesignSystem.reinit(['dropdown', 'modal'])
 */
export const DesignSystem = {
  init: (keys) => DSPluginRegistry.autoInit(keys),
  reinit: (keys) => {
    DSPluginRegistry.cleanCollections(keys);
    DSPluginRegistry.autoInit(keys);
  },
  registry: DSPluginRegistry,
};

// Expose globally for non-module usage
if (typeof window !== 'undefined') {
  window.DesignSystem = DesignSystem;
}
