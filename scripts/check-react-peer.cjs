const assert = require('node:assert/strict');
const { createElement } = require('react');
const { renderToString } = require('react-dom/server');

// The consumer's bundler loads these assets in a browser build.
require.extensions['.css'] = () => {};

const { Button } = require('@patternfly/react-core/dist/dynamic/components/Button');
const { default: CloseIcon } = require('@patternfly/react-icons/dist/dynamic/icons/rh-microns-close-icon');
const { Table } = require('@patternfly/react-table/dist/js/components/Table');

const markup = renderToString(
  createElement(
    'main',
    null,
    createElement(Button, null, 'Save'),
    createElement(CloseIcon, { title: 'Close' }),
    createElement(Table, { 'aria-label': 'Results' })
  )
);

assert.match(markup, /<button\b[^>]*>.*Save/);
assert.match(markup, /<svg\b[^>]*aria-label="Close"/);
assert.match(markup, /<table\b[^>]*role="table"/);
