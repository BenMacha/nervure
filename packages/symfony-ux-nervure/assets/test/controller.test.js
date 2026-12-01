import { Application } from '@hotwired/stimulus';
import { afterEach, beforeAll, describe, expect, it } from 'vitest';
import ChartController from '../dist/controller.js';

const NAME = 'benmacha--ux-nervure--chart';
const tick = () => new Promise((resolve) => setTimeout(resolve, 0));
const spec = {
  type: 'xy',
  categories: ['Jan', 'Feb', 'Mar'],
  series: [{ name: 'Orders', kind: 'bar', data: [3, 5, 4] }],
};

let application;

// jsdom measures nothing: give the elements a size, as a browser would.
beforeAll(() => {
  HTMLCanvasElement.prototype.getContext = () => null;
  Object.defineProperty(HTMLElement.prototype, 'clientWidth', { configurable: true, get: () => 600 });
  Object.defineProperty(HTMLElement.prototype, 'clientHeight', { configurable: true, get: () => 300 });
  globalThis.ResizeObserver ??= class {
    observe() {}
    unobserve() {}
    disconnect() {}
  };
  application = Application.start();
  application.register(NAME, ChartController);
});

afterEach(() => document.body.replaceChildren());

function mount(value) {
  document.body.insertAdjacentHTML(
    'beforeend',
    `<div data-controller="${NAME}" data-${NAME}-spec-value='${JSON.stringify(value)}' data-${NAME}-options-value='{"animation":false}' style="height: 300px"><div data-live-ignore data-${NAME}-target="canvas"></div></div>`,
  );
  return document.body.lastElementChild;
}

describe('the nervure Stimulus controller', () => {
  it('draws the chart in the canvas target', async () => {
    const events = [];
    document.addEventListener(`${NAME}:connect`, (event) => events.push(event.detail.chart), { once: true });
    const element = mount(spec);
    await tick();
    const svg = element.querySelector('[data-live-ignore] svg');
    expect(svg).not.toBeNull();
    expect(svg.textContent).toContain('Feb');
    expect(events).toHaveLength(1);
  });

  it('draws again when the spec value changes, as a Live Component re-render does', async () => {
    const element = mount(spec);
    await tick();
    const svg = element.querySelector('svg');
    let updated = 0;
    element.addEventListener(`${NAME}:update`, () => updated++);
    element.setAttribute(`data-${NAME}-spec-value`, JSON.stringify({ ...spec, categories: ['April', 'May', 'June'] }));
    await tick();
    expect(updated).toBe(1);
    expect(element.textContent).toContain('May');
    expect(element.contains(svg)).toBe(true);
  });

  it('draws again when a morph took the drawing away', async () => {
    const element = mount(spec);
    await tick();
    element.firstElementChild.replaceChildren();
    element.setAttribute(`data-${NAME}-options-value`, '{"animation":false,"theme":"dark"}');
    await tick();
    expect(element.querySelector('svg')).not.toBeNull();
  });

  it('removes the chart with its element', async () => {
    const element = mount(spec);
    await tick();
    const controller = application.getControllerForElementAndIdentifier(element, NAME);
    expect(controller.chart).toBeDefined();
    element.remove();
    await tick();
    expect(controller.chart).toBeUndefined();
    expect(document.querySelector('svg')).toBeNull();
  });

  it('waits for a spec', async () => {
    document.body.insertAdjacentHTML('beforeend', `<div data-controller="${NAME}"></div>`);
    const element = document.body.lastElementChild;
    await tick();
    expect(element.querySelector('svg')).toBeNull();
    element.setAttribute(`data-${NAME}-spec-value`, JSON.stringify({ type: 'gauge', value: 60 }));
    await tick();
    expect(element.querySelector('svg')).not.toBeNull();
  });
});
