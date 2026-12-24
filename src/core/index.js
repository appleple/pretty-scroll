import {
  before,
  getScrollTop,
  getOffset,
  outerHeight
} from '../lib/util.js';

const defaults = {
  container: 'body',
  condition: () => true,
  offsetTop: 0,
  offsetBottom: 0,
  breakpoint: 0
};

export default class PrettyScroll {
  constructor(ele, option) {
    this.opt = {
      ...defaults,
      ...option
    };
    this.containerElement = typeof this.opt.container === 'string' ? document.querySelector(this.opt.container) : this.opt.container;
    this.targetElement = typeof ele === 'string' ? document.querySelector(ele) : ele;
    this.targetWidth = this.targetElement.style.width;
    this.targetBoxSizing = this.targetElement.style.boxSizing;
    before(this.targetElement, '<div class="js-pretty-scroll-before"></div>');
    this.beforeElement = this.targetElement.previousElementSibling;
    this.parentElement = this.targetElement.parentElement;
    this.parentElement.style.position = 'relative';
    this.onScroll = this.onScroll.bind(this);
    this.onResize = this.onResize.bind(this);
    window.addEventListener('scroll', this.onScroll);
    window.addEventListener('resize', this.onResize);
    this.resetPosition(getOffset(this.beforeElement).top - this.opt.offsetTop);
    this.updateFixedPosition();
  }

  destroy() {
    window.removeEventListener('scroll', this.onScroll);
    window.removeEventListener('resize', this.onResize);
    if (this.beforeElement && this.beforeElement.parentElement) {
      this.beforeElement.parentElement.removeChild(this.beforeElement);
    }
    this.targetElement.style.removeProperty('position');
    this.targetElement.style.removeProperty('width');
    this.targetElement.style.removeProperty('box-sizing');
    this.targetElement.style.removeProperty('top');
    this.targetElement.style.removeProperty('left');
  }

  onScroll() {
    this.updateFixedPosition();
  }

  onResize() {
    this.updateFixedPosition();
  }

  applyStyle(style) {
    const target = this.targetElement;
    for (const key in style) {
      target.style[key] = style[key];
    }
  }

  /** 追従をやめて元の配置に戻し、次に追従を始める位置を基準にする */
  resetPosition(startScroll) {
    this.beforeElement.style.height = '0px';
    this.applyStyle({
      position: 'static',
      width: this.targetWidth,
      boxSizing: this.targetBoxSizing
    });
    this.scrollAmount = -this.opt.offsetTop;
    this.scrollOld = startScroll;
  }

  updateFixedPosition() {
    const { beforeElement, containerElement, targetElement } = this;
    const { offsetTop, offsetBottom, condition, breakpoint } = this.opt;
    const scroll = getScrollTop();
    const windowHeight = window.innerHeight;
    const thisHeight = outerHeight(targetElement);
    const beforeOffset = getOffset(beforeElement);
    const startScroll = beforeOffset.top - offsetTop;

    if (!condition() || breakpoint >= window.innerWidth || scroll < startScroll) {
      this.resetPosition(startScroll);
      return;
    }

    const containerPaddingBottom = parseInt(getComputedStyle(containerElement).paddingBottom, 10);
    const containerBottom = getOffset(containerElement).top + outerHeight(containerElement) - containerPaddingBottom;
    const endScroll = containerBottom - Math.min(windowHeight, thisHeight + offsetTop + offsetBottom);
    // scrollAmount は、ウィンドウの上端より上に隠れている高さ。余白を含めて収まる要素は、常に上端を固定する
    const minAmount = -offsetTop;
    const maxAmount = Math.max(minAmount, thisHeight + offsetBottom - windowHeight);
    // position: absolute の top は親要素からの位置なので、ページ上の位置から変換する
    const toParentTop = (pageTop) => pageTop - beforeOffset.top + beforeElement.offsetTop;

    const style = {
      position: 'absolute',
      width: `${beforeElement.offsetWidth}px`,
      boxSizing: 'border-box',
      left: `${beforeElement.offsetLeft}px`
    };

    if (scroll > endScroll) {
      const pageTop = Math.max(beforeOffset.top, containerBottom - thisHeight - offsetBottom);
      this.scrollAmount = endScroll - pageTop;
      this.scrollOld = endScroll;
      style.top = `${toParentTop(pageTop)}px`;
    } else {
      this.scrollAmount = Math.min(maxAmount, Math.max(minAmount, this.scrollAmount + scroll - this.scrollOld));
      this.scrollOld = scroll;
      if (this.scrollAmount === minAmount || this.scrollAmount === maxAmount) {
        style.position = 'fixed';
        style.top = `${-this.scrollAmount}px`;
        style.left = `${beforeOffset.left}px`;
      } else {
        style.top = `${toParentTop(scroll - this.scrollAmount)}px`;
      }
    }
    beforeElement.style.height = `${thisHeight}px`;
    this.applyStyle(style);
  }
}
