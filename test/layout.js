import { vi } from 'vitest';

/**
 * jsdom は要素の大きさと位置を計算しないため、テストで使うページの配置を再現する。
 *
 * - ページの上端から 100px の位置に、高さ 3000px のコンテナー
 * - ページの上端から 150px、左端から 40px の位置に、幅 300px の追従する要素（親要素の上端からは 7px）
 */
const page = { scroll: 0, sideHeight: 0, containerHeight: 0 };

const isContainer = (element) => element === document.body || element.className === 'container';

const mockSize = (name, getSize) => {
  vi.spyOn(HTMLElement.prototype, name, 'get').mockImplementation(function () {
    return getSize(this);
  });
};

export const setup = ({ sideHeight, containerHeight = 3000, windowHeight = 600, windowWidth = 1000, scroll = 0 }) => {
  Object.assign(page, { scroll, sideHeight, containerHeight });
  document.body.style.margin = '0px';
  document.body.innerHTML = `
    <div class="container" style="margin: 0px; padding-bottom: 10px;">
      <div class="column"><div class="side" style="margin: 0px;"></div></div>
    </div>`;
  mockSize('offsetHeight', (element) => (isContainer(element) ? page.containerHeight : page.sideHeight));
  mockSize('offsetWidth', () => 300);
  mockSize('offsetTop', () => 7);
  mockSize('offsetLeft', () => 5);
  vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(function () {
    return isContainer(this) ? { top: 100 - page.scroll, left: 0 } : { top: 150 - page.scroll, left: 40 };
  });
  vi.spyOn(window, 'pageYOffset', 'get').mockImplementation(() => page.scroll);
  vi.stubGlobal('innerHeight', windowHeight);
  vi.stubGlobal('innerWidth', windowWidth);
};

export const scrollTo = (...positions) => {
  positions.forEach((position) => {
    page.scroll = position;
    window.dispatchEvent(new Event('scroll'));
  });
};

export const resizeTo = (windowWidth) => {
  vi.stubGlobal('innerWidth', windowWidth);
  window.dispatchEvent(new Event('resize'));
};

export const side = () => document.querySelector('.side');
export const placeholder = () => document.querySelector('.js-pretty-scroll-before');

/** 追従する要素の、ウィンドウの上端からの表示位置 */
export const visibleTop = () => {
  const { position, top } = side().style;
  if (position === 'fixed') {
    return parseInt(top, 10);
  }
  // 親要素の上端は、ページの上端から 143px（150px - 7px）
  return (position === 'absolute' ? 143 + parseInt(top, 10) : 150) - page.scroll;
};

/** 追従する要素の配置 */
export const placement = () => {
  const { position, top, left } = side().style;
  return position === 'static' ? { position } : { position, top, left };
};
