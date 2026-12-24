'use strict';

const PrettyScroll = require('../index');

const applyJQuery = (jQuery) => {
  jQuery.fn.prettyScroll = function(settings) {
    return this.each((_index, element) => {
      new PrettyScroll(element, settings);
    });
  }
}

if (typeof define === 'function' && define.amd) {
  define(['jquery'], applyJQuery);
} else {
  const jq = window.jQuery ? window.jQuery : window.$;
  if (typeof jq !== 'undefined') {
    applyJQuery(jq);
  }
}

module.exports = applyJQuery;
