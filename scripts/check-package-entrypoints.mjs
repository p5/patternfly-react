import { access } from 'node:fs/promises';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);

// Preserve these public paths when packages add export maps.
for (const entry of [
  '@patternfly/react-core',
  '@patternfly/react-core/dist/styles/base.css',
  '@patternfly/react-core/dist/dynamic/components/Button',
  '@patternfly/react-icons',
  '@patternfly/react-icons/dist/dynamic-modules.json',
  '@patternfly/react-icons/dist/dynamic/icons/rh-microns-close-icon',
  '@patternfly/react-icons/dist/static/rh-microns-close.svg',
  '@patternfly/react-styles',
  '@patternfly/react-styles/css/components/Button/button.css'
]) {
  await access(require.resolve(entry));
}

await access(new URL(import.meta.resolve('@patternfly/react-icons/dist/esm/icons/rh-microns-close-icon.js')));
