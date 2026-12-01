/*
 * nervure for Blade and Livewire.
 *
 * <x-nervure-chart> writes its spec on a wrapper, and the drawing in a <nervure-chart wire:ignore> inside it.
 * Livewire morphs the wrapper (its data-nervure-spec changes) and leaves the drawing alone: this script
 * passes the new spec to the chart, which draws it again. It works the same with Turbo or any morphing.
 *
 * With Vite: import 'nervure/element'; import '../../vendor/benmacha/laravel-nervure/resources/js/nervure-blade.js';
 */
(function () {
  if (typeof window === 'undefined' || window.__nervureBlade) return;
  window.__nervureBlade = true;

  function parse(text) {
    try {
      return text ? JSON.parse(text) : null;
    } catch (error) {
      console.error('nervure: the spec is not valid JSON', error);
      return null;
    }
  }

  function sync(host) {
    var chart = host.querySelector('nervure-chart');
    if (!chart) return;
    var spec = host.getAttribute('data-nervure-spec');
    var options = host.getAttribute('data-nervure-options');
    // Options first: on the first pass the element has no spec yet and only keeps them.
    if (options !== host.__nervureOptions) {
      host.__nervureOptions = options;
      chart.options = parse(options) || {};
    }
    if (spec !== host.__nervureSpec) {
      host.__nervureSpec = spec;
      chart.spec = parse(spec);
    }
  }

  function scan(root) {
    if (root.nodeType !== 1 && root.nodeType !== 9) return;
    if (root.nodeType === 1 && root.hasAttribute('data-nervure-spec')) sync(root);
    root.querySelectorAll('[data-nervure-spec]').forEach(sync);
  }

  function start() {
    scan(document);
    new MutationObserver(function (records) {
      records.forEach(function (record) {
        if (record.type === 'attributes') sync(record.target);
        else record.addedNodes.forEach(scan);
      });
    }).observe(document.documentElement, {
      subtree: true,
      childList: true,
      attributes: true,
      attributeFilter: ['data-nervure-spec', 'data-nervure-options'],
    });
  }

  // A property set before the element is defined would hide the element's own: wait for it.
  customElements.whenDefined('nervure-chart').then(function () {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
    else start();
  });
})();
