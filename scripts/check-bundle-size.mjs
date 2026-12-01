import { gzipSync } from 'node:zlib';
import { rollup } from 'rollup';
import { nodeResolve } from '@rollup/plugin-node-resolve';
import commonjs from '@rollup/plugin-commonjs';
import replace from '@rollup/plugin-replace';
import terser from '@rollup/plugin-terser';

const samples = [
  {
    name: 'core button',
    source: "export { Button } from '@patternfly/react-core';",
    limit: 5500
  },
  {
    name: 'single icon',
    source: "export { default as CloseIcon } from '@patternfly/react-icons/dist/esm/icons/rh-microns-close-icon.js';",
    limit: 1500
  }
];

for (const { name, source, limit } of samples) {
  const entry = '\0bundle-size-entry';
  const bundle = await rollup({
    input: entry,
    external: /^(react|react-dom)(\/|$)/,
    plugins: [
      {
        name: 'bundle-size-entry',
        resolveId(id) {
          if (id === entry) {
            return id;
          }
          // Measure JavaScript only. The style modules still supply class names.
          if (id.endsWith('.css')) {
            return '\0empty-css';
          }
        },
        load(id) {
          if (id === entry) {
            return source;
          }
          if (id === '\0empty-css') {
            return '';
          }
        }
      },
      replace({ preventAssignment: true, 'process.env.NODE_ENV': JSON.stringify('production') }),
      nodeResolve({ browser: true }),
      commonjs(),
      terser({ maxWorkers: 1 })
    ]
  });
  try {
    const { output } = await bundle.generate({ format: 'es' });
    const bytes = output.reduce((total, file) => total + (file.type === 'chunk' ? gzipSync(file.code).length : 0), 0);
    process.stdout.write(`${name}: ${bytes} gzip bytes (limit: ${limit})\n`);
    if (bytes > limit) {
      process.exitCode = 1;
    }
  } finally {
    await bundle.close();
  }
}
