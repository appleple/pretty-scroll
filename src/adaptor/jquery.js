import PrettyScroll from '../index.js';

const applyJQuery = (jQuery) => {
  jQuery.fn.prettyScroll = function (settings) {
    return this.each((_index, element) => {
      new PrettyScroll(element, settings);
    });
  };
};

if (typeof define === 'function' && define.amd) {
  define(['jquery'], applyJQuery);
} else {
  const jq = window.jQuery ? window.jQuery : window.$;
  if (typeof jq !== 'undefined') {
    applyJQuery(jq);
  }
}

export default applyJQuery;
