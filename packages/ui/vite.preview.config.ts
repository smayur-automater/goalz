import react from '@vitejs/plugin-react';
import { createRequire } from 'node:module';
import path from 'node:path';
import { defineConfig } from 'vite';

// Bundles preview/main.tsx into one script for the shareable design preview.
const require = createRequire(import.meta.url);
const svgWeb = path.join(
  path.dirname(require.resolve('react-native-svg/package.json')),
  'lib/module/ReactNativeSVG.web.js',
);

export default defineConfig({
  plugins: [react()],
  define: {
    __DEV__: false,
    'process.env.NODE_ENV': JSON.stringify('production'),
  },
  resolve: {
    alias: [
      { find: /^react-native$/, replacement: path.resolve('preview/react-native-web-shim.ts') },
      { find: /^react-native-svg$/, replacement: svgWeb },
    ],
    extensions: ['.web.tsx', '.web.ts', '.web.js', '.tsx', '.ts', '.js', '.json'],
    mainFields: ['module', 'browser', 'main'],
  },
  build: {
    outDir: 'preview-dist',
    emptyOutDir: true,
    lib: {
      entry: 'preview/main.tsx',
      formats: ['iife'],
      name: 'GoalzPreview',
      fileName: () => 'preview.js',
    },
  },
});
