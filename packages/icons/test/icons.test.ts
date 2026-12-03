import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { gzipSync } from 'node:zlib';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  categories,
  icon,
  iconCss,
  iconNames,
  icons,
  iconSvg,
  iconTree,
  injectStyles,
  play,
  resolveIcon,
  toMarkup,
  type IconDef,
} from '../src/index.ts';
import { MOTIONS, timing } from '../src/styles.ts';
import { PALETTES, colorsOf } from '../src/palette.ts';

/** The package folder, wherever vitest runs from. */
const PKG = join(import.meta.dirname, '..');
const defs: IconDef[] = Object.values(icons);
const parse = (markup: string): SVGSVGElement => {
  const doc = new DOMParser().parseFromString(markup, 'image/svg+xml');
  expect(doc.querySelector('parsererror')).toBeNull();
  return doc.documentElement as unknown as SVGSVGElement;
};

describe('the set', () => {
  it('has at least 240 icons, in every family', () => {
    expect(defs.length).toBeGreaterThanOrEqual(240);
    for (const c of categories)
      expect(
        defs.some((d) => d.category === c.id),
        c.id,
      ).toBe(true);
    for (const d of defs) expect(categories.map((c) => c.id)).toContain(d.category);
  });

  it('lists every file of src/icons, under its own name', () => {
    const files = readdirSync(join(PKG, 'src/icons'))
      .filter((f) => f !== 'index.ts')
      .map((f) => f.replace(/\.ts$/, ''));
    expect([...iconNames].sort()).toEqual(files.sort());
    for (const [name, def] of Object.entries(icons)) expect(def.name).toBe(name);
  });

  it('knows every motion it uses', () => {
    for (const d of defs) if (d.motion !== 'draw' && d.motion !== 'write') expect(MOTIONS).toHaveProperty(d.motion);
  });

  it('keeps each icon tiny and the whole set small', () => {
    for (const d of defs) expect(JSON.stringify(d).length, d.name).toBeLessThan(900);
    const all = gzipSync(JSON.stringify(defs)).length;
    console.log(`${defs.length} icons, ${(all / 1024).toFixed(1)} kB of data gzipped`);
    // The set grows towards a thousand icons: the budget is an average, 80 bytes gzipped per icon
    expect(all / defs.length).toBeLessThan(80);
  });
});

describe.each(defs.map((d) => [d.name, d] as const))('%s', (_, def) => {
  it('is valid SVG on the 24 grid, mono, duo and colour, still and animated', () => {
    for (const variant of ['mono', 'duo', 'color'] as const)
      for (const animate of ['none', 'load', 'loop'] as const) {
        const markup = iconSvg(def, { variant, animate });
        expect(markup).not.toMatch(/NaN|undefined|Infinity/);
        const svg = parse(markup);
        expect(svg.getAttribute('viewBox')).toBe('0 0 24 24');
        expect(svg.querySelectorAll('path,circle,rect,ellipse').length).toBe(def.shapes.length);
        for (const el of svg.querySelectorAll('path'))
          expect(el.getAttribute('d')).toMatch(/^M[\d.\s,MLHVCSAZmlhvcsaz-]+$/);
        for (const el of svg.querySelectorAll('circle,rect,ellipse'))
          for (const a of ['cx', 'cy', 'r', 'x', 'y', 'width', 'height', 'rx', 'ry'])
            if (el.hasAttribute(a)) expect(Number.isFinite(Number(el.getAttribute(a))), a).toBe(true);
      }
  });

  it('colours its areas and marks only in duo', () => {
    const mono = iconSvg(def);
    const duo = iconSvg(def, { variant: 'duo' });
    expect(mono).not.toContain('--nv-icon');
    if (def.shapes.some((s) => /[*!]/.test(/^[*!#%~^]*/.exec(s)![0]))) expect(duo).toContain('--nv-icon');
  });

  it('tints every shape in colour, from its palette, and lets each tint be changed', () => {
    const svg = parse(iconSvg(def, { variant: 'color' }));
    expect(svg.getAttribute('data-variant')).toBe('color');
    for (const el of svg.querySelectorAll('path,circle,rect,ellipse'))
      expect(el.getAttribute('style') ?? '', def.name).toMatch(/var\(--nv-icon-c[1-4],#[0-9a-f]{6}\)/);
    expect(colorsOf(def)).toHaveLength(4);
    for (const c of colorsOf(def)) expect(c).toMatch(/^#[0-9a-f]{6}$/);
  });

  it('says how long it moves', () => {
    const t = timing(def);
    expect(t.motion).toBe(def.motion);
    expect(t.duration).toBeGreaterThan(300);
    expect(t.duration).toBeLessThan(2000);
    expect(t.loop).toBeGreaterThanOrEqual(t.duration);
  });

  it('matches its static files', () => {
    for (const [dir, variant] of [
      ['svg', 'mono'],
      ['svg/duo', 'duo'],
      ['svg/color', 'color'],
    ] as const) {
      const file = readFileSync(join(PKG, dir, `${def.name}.svg`), 'utf8');
      expect(file).toBe(`${toMarkup(iconTree(def, { variant }, { fixed: true }))}\n`);
      expect(file).not.toContain('var(');
    }
  });
});

describe('options', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('is decorative by default, named with a title', () => {
    const plain = parse(iconSvg('bell'));
    expect(plain.getAttribute('aria-hidden')).toBe('true');
    expect(plain.hasAttribute('role')).toBe(false);
    const named = parse(iconSvg('bell', { title: 'Notifications & alerts' }));
    expect(named.getAttribute('role')).toBe('img');
    expect(named.getAttribute('aria-label')).toBe('Notifications & alerts');
    expect(named.querySelector('title')?.textContent).toBe('Notifications & alerts');
    expect(named.hasAttribute('aria-hidden')).toBe(false);
  });

  it('takes size, colours and stroke width', () => {
    const svg = parse(iconSvg('heart', { size: 32, color: 'red', accent: '#123456', fill: 'pink', strokeWidth: 1.5 }));
    expect(svg.getAttribute('width')).toBe('32');
    expect(svg.getAttribute('stroke-width')).toBe('1.5');
    expect(svg.getAttribute('style')).toContain('color:red');
    expect(svg.getAttribute('style')).toContain('--nv-icon-accent:#123456');
    expect(svg.getAttribute('style')).toContain('--nv-icon-fill:pink');
    expect(parse(iconSvg('heart', { size: '2em' })).getAttribute('height')).toBe('2em');
  });

  it('takes the tints of the colour colouring, one to four', () => {
    const svg = parse(iconSvg('heart', { variant: 'color', colors: ['#111111', '', '#333333'] }));
    const style = svg.getAttribute('style') ?? '';
    expect(style).toContain('--nv-icon-c1:#111111');
    expect(style).not.toContain('--nv-icon-c2');
    expect(style).toContain('--nv-icon-c3:#333333');
    expect(Object.keys(PALETTES)).toEqual(categories.map((c) => c.id));
  });

  it('cannot break out of its style attribute', () => {
    const markup = iconSvg('heart', { color: 'red;"><script>alert(1)</script>' });
    expect(markup).not.toContain('<script');
    parse(markup);
  });

  it('marks what moves', () => {
    const still = parse(iconSvg('bell'));
    expect(still.hasAttribute('data-animate')).toBe(false);
    expect(still.querySelector('[pathLength], .nvi-m')).toBeNull();
    const moving = parse(iconSvg('bell', { animate: 'hover' }));
    expect(moving.getAttribute('data-animate')).toBe('hover');
    expect(moving.querySelector('.nvi-m.nvi-ring')).not.toBeNull();
    expect(moving.querySelectorAll('[pathLength="1"]').length).toBeGreaterThan(0);
    expect(parse(iconSvg('check', { animate: 'click' })).classList.contains('nvi-x')).toBe(true);
    expect(parse(iconSvg('menu', { animate: 'load' })).querySelectorAll('.nvi-m').length).toBe(3);
  });

  it('adds the stylesheet to the markup only when asked', () => {
    expect(iconSvg('bell', { animate: 'load' })).not.toContain('<style>');
    expect(iconSvg('bell', { animate: 'load', css: true })).toContain('<style>');
    expect(iconSvg('bell', { css: true })).not.toContain('<style>');
  });

  it('throws on an unknown name', () => {
    expect(() => resolveIcon('nope' as 'bell')).toThrow(/no icon named/);
  });
});

describe('icon()', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('builds an element and adds the stylesheet once', () => {
    const a = icon('bell', { animate: 'click' });
    icon('heart', { animate: 'hover' });
    expect(a.tagName.toLowerCase()).toBe('svg');
    expect(a.namespaceURI).toBe('http://www.w3.org/2000/svg');
    expect(document.querySelectorAll('#nv-icons-style').length).toBe(1);
    document.body.append(a);
    a.querySelector('path')!.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    expect(a.classList.contains('nvi-on')).toBe(true);
    a.remove();
  });

  it('stays still for readers who ask for less motion', () => {
    vi.stubGlobal('matchMedia', (q: string) => ({ matches: q.includes('reduced-motion') }));
    const svg = icon('bell', { animate: 'loop' });
    expect(svg.hasAttribute('data-animate')).toBe(false);
    expect(svg.querySelector('.nvi-m, [pathLength]')).toBeNull();
    play(svg);
    expect(svg.classList.contains('nvi-on')).toBe(false);
  });

  it('turns every animation off in the stylesheet when less motion is asked', () => {
    expect(iconCss).toContain('@media (prefers-reduced-motion:reduce){.nvi,.nvi *{animation:none!important}}');
  });
});

describe('<nv-icon>', () => {
  it('draws the icon in its light DOM and follows its attributes', async () => {
    await import('../src/element.ts');
    const el = document.createElement('nv-icon');
    el.setAttribute('name', 'bell');
    el.setAttribute('size', '32');
    el.setAttribute('animate', 'hover');
    el.setAttribute('label', 'Alerts');
    document.body.append(el);
    const svg = el.querySelector('svg')!;
    expect(svg.getAttribute('width')).toBe('32');
    expect(svg.getAttribute('aria-label')).toBe('Alerts');
    expect(el.classList.contains('nv-icon-trigger')).toBe(true);
    el.setAttribute('name', 'heart');
    expect(el.querySelector('svg')!.classList.contains('nvi-heart')).toBe(true);
    el.setAttribute('name', 'nope');
    expect(el.querySelector('svg')).toBeNull();
    el.remove();
  });
});

describe('React', () => {
  it('returns an svg element with React props', async () => {
    vi.resetModules();
    vi.doMock('react', async (original) => ({
      ...(await original<typeof import('react')>()),
      useEffect: () => undefined,
    }));
    const { Icon } = await import('../src/react.tsx');
    const el = Icon({
      name: 'bell',
      size: 20,
      animate: 'hover',
      className: 'x',
      title: 'Bell',
      onClick: () => undefined,
    });
    const props = el.props as Record<string, unknown>;
    expect(el.type).toBe('svg');
    expect(props.className).toBe('nvi nvi-bell x');
    expect(props.strokeWidth).toBe('2');
    expect(props['aria-label']).toBe('Bell');
    expect(typeof props.onClick).toBe('function');
    vi.doUnmock('react');
  });
});

describe('Vue', () => {
  it('renders on the server', async () => {
    const { createSSRApp, h } = await import('vue');
    const { renderToString } = await import('vue/server-renderer');
    const { NvIcon } = await import('../src/vue.ts');
    const html = await renderToString(
      createSSRApp({ render: () => h(NvIcon, { name: 'heart', variant: 'duo', animate: 'load', title: 'Like' }) }),
    );
    const svg = parse(html.replace(/<!--.*?-->/g, ''));
    expect(svg.getAttribute('data-variant')).toBe('duo');
    expect(svg.getAttribute('aria-label')).toBe('Like');
    expect(svg.querySelector('.nvi-beat')).not.toBeNull();
  });
});

describe('injectStyles', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('adds the stylesheet to a document from another realm (jsdom, iframe)', () => {
    // A `Document` of this realm that the document is not an instance of, as under jsdom or from an iframe
    vi.stubGlobal('Document', Object.create(null) as object);
    const doc = document.implementation.createHTMLDocument('other');
    expect(() => injectStyles(doc)).not.toThrow();
    expect(doc.head.querySelector('style')?.textContent).toBe(iconCss);
  });

  it('adds it to a shadow root, once', () => {
    const host = document.createElement('div');
    const root = host.attachShadow({ mode: 'open' });
    injectStyles(root);
    injectStyles(root);
    expect(root.querySelectorAll('style')).toHaveLength(1);
  });
});
