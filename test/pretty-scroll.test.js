import { afterEach, describe, expect, it, vi } from 'vitest';
import PrettyScroll from '../src/index.js';
import { placeholder, placement, resizeTo, scrollTo, setup, side, visibleTop } from './layout.js';

let instance;

const start = (layout, options) => {
  setup(layout);
  instance = new PrettyScroll('.side', { container: '.container', offsetTop: 20, offsetBottom: 20, ...options });
};

const isStatic = { position: 'static' };
const fixedAt = (top) => ({ position: 'fixed', top, left: '40px' });
const absoluteAt = (top) => ({ position: 'absolute', top, left: '5px' });

afterEach(() => {
  instance?.destroy();
  instance = undefined;
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  document.body.innerHTML = '';
});

describe('ウィンドウより低い要素', () => {
  it('上端が offsetTop の位置に来るまでは動かさず、来たら固定する', () => {
    start({ sideHeight: 200 });
    expect(placement()).toEqual(isStatic);
    scrollTo(129);
    expect(placement()).toEqual(isStatic);
    scrollTo(130);
    expect(placement()).toEqual(fixedAt('20px'));
  });

  it('コンテナーの下端に着いたら、はみ出さない位置で止める', () => {
    start({ sideHeight: 200 });
    scrollTo(2850);
    expect(placement()).toEqual(fixedAt('20px'));
    scrollTo(2851);
    expect(placement()).toEqual(absoluteAt('2727px'));
  });

  it('上へ戻ると、元の配置に戻す', () => {
    start({ sideHeight: 200 });
    scrollTo(1000, 0);
    expect(placement()).toEqual(isStatic);
  });

  it('スクロール済みのページで始めても、すぐに固定する', () => {
    start({ sideHeight: 200, scroll: 1000 });
    expect(placement()).toEqual(fixedAt('20px'));
  });
});

describe('ウィンドウより高い要素', () => {
  it('下端が見えるまでは一緒にスクロールし、見えたら下端を固定する', () => {
    start({ sideHeight: 1000 });
    scrollTo(129, 569);
    expect(placement()).toEqual(absoluteAt('7px'));
    scrollTo(570);
    expect(placement()).toEqual(fixedAt('-420px'));
    scrollTo(1000);
    expect(placement()).toEqual(fixedAt('-420px'));
  });

  it('上へ戻るときは、上端が見えるまで一緒にスクロールし、見えたら上端を固定する', () => {
    start({ sideHeight: 1000 });
    scrollTo(1000, 900);
    expect(placement()).toEqual(absoluteAt('437px'));
    scrollTo(560);
    expect(placement()).toEqual(fixedAt('20px'));
    scrollTo(500);
    expect(placement()).toEqual(fixedAt('20px'));
  });
});

describe('表示位置の連続性', () => {
  const range = (from, to, step) =>
    Array.from({ length: Math.abs(to - from) / step + 1 }, (_, index) => from + Math.sign(to - from) * index * step);

  /** 表示位置が、スクロールした量を超えて動いた地点を返す */
  const findJumps = (positions) => {
    const jumps = [];
    let previous = { position: 0, top: visibleTop() };
    positions.forEach((position) => {
      scrollTo(position);
      const top = visibleTop();
      if (Math.abs(top - previous.top) > Math.abs(position - previous.position)) {
        jumps.push(`${previous.position} → ${position}: ${previous.top} → ${top}`);
      }
      previous = { position, top };
    });
    return jumps;
  };

  it.each([200, 560, 561, 590, 600, 640, 1000])('高さ %ipx の要素は、下っても戻っても表示位置が飛ばない', (sideHeight) => {
    start({ sideHeight });
    expect(findJumps([...range(0, 3500, 1), ...range(3500, 0, 1)])).toEqual([]);
    expect(findJumps([...range(0, 3500, 100), ...range(3500, 0, 100)])).toEqual([]);
  });

  it.each([200, 590, 1000])('高さ %ipx の要素は、離れた位置へ一気に移動しても表示位置が飛ばない', (sideHeight) => {
    start({ sideHeight });
    expect(findJumps([3500, 2500, 0, ...range(0, 1000, 1), 0, 200, 3500, 1000, 0, ...range(0, 1000, 10)])).toEqual([]);
  });

  it.each([200, 590, 1000])('コンテナーと同じ高さ（%ipx）の要素は、元の位置から動かさない', (sideHeight) => {
    start({ sideHeight, containerHeight: sideHeight + 60 });
    [...range(0, 1500, 10), ...range(1500, 0, 10)].forEach((position) => {
      scrollTo(position);
      expect(visibleTop()).toBe(150 - position);
    });
  });
});

describe('元の位置を保つ要素', () => {
  it('追従している間だけ、元の要素と同じ高さを確保する', () => {
    start({ sideHeight: 200 });
    expect(placeholder().nextElementSibling).toBe(side());
    expect(placeholder().style.height).toBe('0px');
    scrollTo(1000);
    expect(placeholder().style.height).toBe('200px');
    scrollTo(0);
    expect(placeholder().style.height).toBe('0px');
  });

  it('追従している間は元の幅に固定し、離れたら最初の指定に戻す', () => {
    setup({ sideHeight: 200 });
    side().style.width = '50%';
    side().style.boxSizing = 'content-box';
    instance = new PrettyScroll('.side');
    scrollTo(1000);
    expect([side().style.width, side().style.boxSizing]).toEqual(['300px', 'border-box']);
    scrollTo(0);
    expect([side().style.width, side().style.boxSizing]).toEqual(['50%', 'content-box']);
  });
});

describe('オプション', () => {
  it('対象とコンテナーに、要素を直接指定できる', () => {
    setup({ sideHeight: 200 });
    instance = new PrettyScroll(side(), { container: document.querySelector('.container') });
    scrollTo(2851);
    expect(placement()).toEqual(fixedAt('0px'));
    scrollTo(2891);
    expect(placement()).toEqual(absoluteAt('2747px'));
  });

  it('省略すると、body の中を余白なしで追従する', () => {
    setup({ sideHeight: 200 });
    instance = new PrettyScroll('.side');
    scrollTo(149);
    expect(placement()).toEqual(isStatic);
    scrollTo(150);
    expect(placement()).toEqual(fixedAt('0px'));
  });

  it('ウィンドウの幅が breakpoint 以下の間は、追従しない', () => {
    start({ sideHeight: 200, windowWidth: 575, scroll: 1000 }, { breakpoint: 575 });
    expect(placement()).toEqual(isStatic);
    resizeTo(576);
    expect(placement()).toEqual(fixedAt('20px'));
    resizeTo(575);
    expect(placement()).toEqual(isStatic);
    expect(placeholder().style.height).toBe('0px');
  });

  it('condition が false を返す間は、追従しない', () => {
    let enabled = false;
    start({ sideHeight: 200 }, { condition: () => enabled });
    scrollTo(1000);
    expect(placement()).toEqual(isStatic);
    enabled = true;
    scrollTo(1001);
    expect(placement()).toEqual(fixedAt('20px'));
    enabled = false;
    scrollTo(1002);
    expect(placement()).toEqual(isStatic);
    expect(placeholder().style.height).toBe('0px');
  });
});

describe('destroy', () => {
  it('追加した要素とスタイルを取り除き、以後は動かさない', () => {
    start({ sideHeight: 200 });
    scrollTo(1000);
    instance.destroy();
    scrollTo(1100);
    resizeTo(900);
    expect(placeholder()).toBeNull();
    expect(side().getAttribute('style')).toBe('margin: 0px;');
  });

  it('2 回呼んでも、例外を投げない', () => {
    start({ sideHeight: 200 });
    instance.destroy();
    expect(() => instance.destroy()).not.toThrow();
  });
});
