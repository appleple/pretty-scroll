import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { before, getOffset, getScrollLeft, getScrollTop, outerHeight } from '../src/lib/util.js';

const mockScroll = (target, top, left) => {
  const [topName, leftName] = target === window ? ['pageYOffset', 'pageXOffset'] : ['scrollTop', 'scrollLeft'];
  vi.spyOn(target, topName, 'get').mockReturnValue(top);
  vi.spyOn(target, leftName, 'get').mockReturnValue(left);
};

beforeEach(() => {
  document.body.innerHTML = '<div style="margin: 10px 0px 5px;"></div>';
});

afterEach(() => {
  vi.restoreAllMocks();
  document.body.innerHTML = '';
});

it.each([
  ['window', () => window],
  ['html 要素', () => document.documentElement],
  ['body 要素', () => document.body]
])('スクロールした量を %s から取得する', (_name, getTarget) => {
  expect([getScrollTop(), getScrollLeft()]).toEqual([0, 0]);
  mockScroll(getTarget(), 30, 40);
  expect([getScrollTop(), getScrollLeft()]).toEqual([30, 40]);
});

it('getOffset は、ページの左上からの位置を返す', () => {
  const element = document.querySelector('div');
  vi.spyOn(element, 'getBoundingClientRect').mockReturnValue({ top: -10, left: 5 });
  mockScroll(window, 30, 40);
  expect(getOffset(element)).toEqual({ top: 20, left: 45 });
});

it('outerHeight は、上下の margin を含む高さを返す', () => {
  const element = document.querySelector('div');
  vi.spyOn(element, 'offsetHeight', 'get').mockReturnValue(100);
  expect(outerHeight(element)).toBe(115);
});

it('before は、要素の直前に HTML を追加する', () => {
  before(document.querySelector('div'), '<i></i>');
  expect(document.querySelector('div').previousElementSibling.tagName).toBe('I');
});
