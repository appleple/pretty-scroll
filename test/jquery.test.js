import jquery from 'jquery';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { placement, scrollTo, setup } from './layout.js';

beforeEach(() => {
  vi.resetModules();
  setup({ sideHeight: 200 });
});

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  delete jquery.fn.prettyScroll;
  document.body.innerHTML = '';
});

const load = async () => (await import('../src/adaptor/jquery.js')).default;

it('選んだ要素を追従させ、メソッドチェーンを続けられる', async () => {
  vi.stubGlobal('jQuery', jquery);
  await load();
  const elements = jquery('.side');
  expect(elements.prettyScroll({ container: '.container', offsetTop: 20 })).toBe(elements);
  scrollTo(1000);
  expect(placement()).toEqual({ position: 'fixed', top: '20px', left: '40px' });
});

it('選んだすべての要素に適用し、要素が無ければ何もしない', async () => {
  vi.stubGlobal('jQuery', jquery);
  await load();
  document.body.innerHTML = '<div><p></p></div><div><p></p></div>';
  jquery('p').prettyScroll();
  expect(document.querySelectorAll('.js-pretty-scroll-before + p')).toHaveLength(2);
  expect(() => jquery('.not-found').prettyScroll()).not.toThrow();
});

it('$ だけがあるページでも登録する', async () => {
  vi.stubGlobal('$', jquery);
  await load();
  expect(jquery.fn.prettyScroll).toBeTypeOf('function');
});

it('jQuery が無いページで読み込んでも例外を投げず、あとから登録できる', async () => {
  const applyJQuery = await load();
  expect(jquery.fn.prettyScroll).toBeUndefined();
  applyJQuery(jquery);
  expect(jquery.fn.prettyScroll).toBeTypeOf('function');
});

it('AMD では、jquery に依存するモジュールとして登録する', async () => {
  const define = Object.assign(vi.fn(), { amd: {} });
  vi.stubGlobal('define', define);
  const applyJQuery = await load();
  expect(define).toHaveBeenCalledExactlyOnceWith(['jquery'], applyJQuery);
});
