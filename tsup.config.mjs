import { readFileSync } from 'node:fs';
import { defineConfig } from 'tsup';

const pkg = JSON.parse(readFileSync(new URL('./package.json', import.meta.url)));

const banner = `/*!
 * pretty-scroll v${pkg.version}
 * (c) ${pkg.author}
 * Released under the MIT License.
 */`;

const iife = {
  entry: { 'pretty-scroll': 'src/index.js' },
  outDir: 'js',
  format: ['iife'],
  globalName: 'PrettyScroll',
  target: 'es2017',
  clean: false,
  sourcemap: false,
  dts: false,
  banner: { js: banner },
  // esbuild の iife は `export default` を `.default` に残すため、
  // 従来の `window.PrettyScroll` (クラス直参照) と互換にするため unwrap する。
  footer: { js: 'PrettyScroll = PrettyScroll.default;' },
  outExtension: () => ({ js: '.js' })
};

// jQuery プラグイン。読み込まれた時点で jQuery に prettyScroll を登録するだけなので、グローバル変数は公開しない
const jquery = {
  ...iife,
  entry: { 'jquery-pretty-scroll': 'src/adaptor/jquery.js' },
  globalName: undefined,
  footer: undefined
};

export default defineConfig([
  {
    entry: { index: 'src/index.js' },
    outDir: 'lib',
    format: ['cjs', 'esm'],
    target: 'es2017',
    clean: true,
    sourcemap: false,
    dts: false,
    // 従来 (babel-plugin-add-module-exports) と同じく `require('pretty-scroll')` でクラスを直接返す。
    footer: (ctx) => (ctx.format === 'cjs' ? { js: 'module.exports = module.exports.default;' } : undefined)
  },
  { ...iife, clean: true },
  {
    ...iife,
    entry: { 'pretty-scroll.min': 'src/index.js' },
    minify: true
  },
  jquery,
  {
    ...jquery,
    entry: { 'jquery-pretty-scroll.min': 'src/adaptor/jquery.js' },
    minify: true
  }
]);
