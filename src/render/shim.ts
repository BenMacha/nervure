/**
 * A small document, enough for charts to draw themselves where there is no browser: Node, Deno, Bun, workers.
 * Elements keep their attributes, children, text and style; events, layout and canvas do nothing.
 */
const SVG = 'http://www.w3.org/2000/svg';
const HTML = 'http://www.w3.org/1999/xhtml';
const XLINK = 'http://www.w3.org/1999/xlink';

const kebab = (name: string): string => name.replace(/[A-Z]/g, (m) => `-${m.toLowerCase()}`);
const escape = (value: string, quote = false): string => {
  const s = value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  return quote ? s.replace(/"/g, '&quot;') : s;
};

export class ShimText {
  readonly nodeType = 3;
  parentNode: ShimElement | null = null;
  data: string;
  constructor(data: string) {
    this.data = data;
  }
  get textContent(): string {
    return this.data;
  }
  set textContent(value: string) {
    this.data = value;
  }
  cloneNode(): ShimText {
    return new ShimText(this.data);
  }
  remove(): void {
    this.parentNode?.removeChild(this);
  }
}
type Child = ShimElement | ShimText;

/** `style`: declarations in order, read and written by their CSS or camel-case names. */
class ShimStyle {
  readonly list = new Map<string, string>();
  [name: string]: unknown;
  getPropertyValue(name: string): string {
    return this.list.get(name) ?? '';
  }
  setProperty(name: string, value: string | null): void {
    if (value === null || value === '') this.list.delete(name);
    else this.list.set(name, value);
  }
  removeProperty(name: string): string {
    const old = this.getPropertyValue(name);
    this.list.delete(name);
    return old;
  }
  get cssText(): string {
    return [...this.list].map(([k, v]) => `${k}: ${v};`).join(' ');
  }
  set cssText(text: string) {
    this.list.clear();
    for (const part of text.split(';')) {
      const at = part.indexOf(':');
      if (at > 0) this.setProperty(part.slice(0, at).trim(), part.slice(at + 1).trim());
    }
  }
}
const OWN = new Set(['list', 'getPropertyValue', 'setProperty', 'removeProperty', 'cssText']);
const styleOf = (): ShimStyle =>
  new Proxy(new ShimStyle(), {
    get: (t, k) =>
      typeof k !== 'string' || OWN.has(k) ? (Reflect.get(t, k, t) as unknown) : t.getPropertyValue(kebab(k)),
    set: (t, k, v) => {
      if (typeof k !== 'string' || OWN.has(k)) return Reflect.set(t, k, v, t);
      t.setProperty(kebab(k), v == null ? '' : String(v));
      return true;
    },
  });

// Selectors: tags, `*`, `#id`, `.class`, `[name]`, `[name="value"]` (with ^= $= *= ~=), descendant and `>`.
interface Simple {
  tag?: string;
  test: ((e: ShimElement) => boolean)[];
}
const ATTR = /^\[\s*([\w:-]+)\s*(?:([~^$*]?=)\s*(?:"([^"]*)"|'([^']*)'|([^\]\s]*)))?\s*\]/;
function compound(text: string): Simple {
  const out: Simple = { test: [] };
  let s = text;
  const tag = /^(\*|[\w-]+)/.exec(s);
  if (tag) {
    if (tag[1] !== '*') out.tag = tag[1].toLowerCase();
    s = s.slice(tag[0].length);
  }
  while (s) {
    const id = /^#([\w-]+)/.exec(s);
    const cls = /^\.([\w-]+)/.exec(s);
    const attr = ATTR.exec(s);
    if (id) out.test.push((e) => e.getAttribute('id') === id[1]);
    else if (cls) out.test.push((e) => e.classList.contains(cls[1]));
    else if (attr) {
      const [, name, op, a, b, c] = attr;
      const want = a ?? b ?? c ?? '';
      out.test.push((e) => {
        const v = e.getAttribute(name);
        if (v === null) return false;
        if (!op) return true;
        if (op === '=') return v === want;
        if (op === '^=') return v.startsWith(want);
        if (op === '$=') return v.endsWith(want);
        if (op === '*=') return v.includes(want);
        return v.split(/\s+/).includes(want);
      });
    } else throw new Error(`@nervure/chart/render: selector not understood: ${text}`);
    s = s.slice((id ?? cls ?? attr)![0].length);
  }
  return out;
}
const fits = (e: ShimElement, p: Simple) =>
  (!p.tag || e.localName.toLowerCase() === p.tag) && p.test.every((t) => t(e));

type Chain = { part: Simple; child: boolean }[];
function parse(selector: string): Chain[] {
  return selector.split(',').map((one) => {
    const tokens = one
      .trim()
      .replace(/\s*>\s*/g, ' > ')
      .split(/\s+/);
    const chain: Chain = [];
    let child = false;
    for (const t of tokens) {
      if (t === '>') child = true;
      else {
        chain.push({ part: compound(t), child });
        child = false;
      }
    }
    return chain;
  });
}
function chainFits(e: ShimElement, chain: Chain, i = chain.length - 1): boolean {
  if (!fits(e, chain[i].part)) return false;
  if (i === 0) return true;
  let up = e.parentNode;
  while (up) {
    if (chainFits(up, chain, i - 1)) return true;
    if (chain[i].child) return false;
    up = up.parentNode;
  }
  return false;
}

export class ShimElement {
  readonly nodeType = 1;
  parentNode: ShimElement | null = null;
  readonly childNodes: Child[] = [];
  readonly attrs = new Map<string, string>();
  readonly style = styleOf();
  /** Size of the element: set it on the element a chart is drawn in. */
  clientWidth = 0;
  clientHeight = 0;
  readonly offsetWidth = 0;
  readonly offsetHeight = 0;
  readonly isConnected = false;
  readonly namespaceURI: string;
  readonly localName: string;
  readonly ownerDocument: ShimDocument;
  constructor(namespaceURI: string, localName: string, ownerDocument: ShimDocument) {
    this.namespaceURI = namespaceURI;
    this.localName = localName;
    this.ownerDocument = ownerDocument;
  }

  get tagName(): string {
    return this.namespaceURI === HTML ? this.localName.toUpperCase() : this.localName;
  }
  get nodeName(): string {
    return this.tagName;
  }
  get children(): ShimElement[] {
    return this.childNodes.filter((n): n is ShimElement => n instanceof ShimElement);
  }
  get firstChild(): Child | null {
    return this.childNodes[0] ?? null;
  }
  get lastChild(): Child | null {
    return this.childNodes.at(-1) ?? null;
  }
  get firstElementChild(): ShimElement | null {
    return this.children[0] ?? null;
  }
  get parentElement(): ShimElement | null {
    return this.parentNode;
  }
  get nextSibling(): Child | null {
    const list = this.parentNode?.childNodes;
    return list ? (list[list.indexOf(this) + 1] ?? null) : null;
  }
  get previousSibling(): Child | null {
    const list = this.parentNode?.childNodes;
    return list ? (list[list.indexOf(this) - 1] ?? null) : null;
  }

  getAttribute(name: string): string | null {
    if (name === 'style') return this.style.list.size ? this.style.cssText : null;
    return this.attrs.get(name) ?? null;
  }
  setAttribute(name: string, value: unknown): void {
    if (name === 'style') this.style.cssText = String(value);
    else this.attrs.set(name, String(value));
  }
  setAttributeNS(_ns: string | null, name: string, value: unknown): void {
    this.setAttribute(name, value);
  }
  removeAttribute(name: string): void {
    if (name === 'style') this.style.list.clear();
    else this.attrs.delete(name);
  }
  hasAttribute(name: string): boolean {
    return this.getAttribute(name) !== null;
  }
  getAttributeNames(): string[] {
    return [...this.attrs.keys(), ...(this.style.list.size ? ['style'] : [])];
  }
  toggleAttribute(name: string, force?: boolean): boolean {
    const on = force ?? !this.hasAttribute(name);
    if (on) this.setAttribute(name, '');
    else this.removeAttribute(name);
    return on;
  }
  get id(): string {
    return this.attrs.get('id') ?? '';
  }
  set id(value: string) {
    this.attrs.set('id', value);
  }
  get className(): string {
    return this.attrs.get('class') ?? '';
  }
  set className(value: string) {
    this.attrs.set('class', value);
  }
  get classList() {
    const names = () => this.className.split(/\s+/).filter(Boolean);
    const write = (list: string[]) => {
      this.className = list.join(' ');
    };
    return {
      contains: (n: string) => names().includes(n),
      add: (...n: string[]) => {
        write([...new Set([...names(), ...n])]);
      },
      remove: (...n: string[]) => {
        write(names().filter((x) => !n.includes(x)));
      },
      toggle: (n: string, force?: boolean) => {
        const on = force ?? !names().includes(n);
        write(on ? [...new Set([...names(), n])] : names().filter((x) => x !== n));
        return on;
      },
    };
  }
  get dataset(): Record<string, string | undefined> {
    const name = (k: string) => `data-${kebab(k)}`;
    return new Proxy<Record<string, string | undefined>>(
      {},
      {
        get: (_, k) => (typeof k === 'string' ? (this.attrs.get(name(k)) ?? undefined) : undefined),
        set: (_, k, v) => {
          if (typeof k === 'string') this.attrs.set(name(k), String(v));
          return true;
        },
        deleteProperty: (_, k) => typeof k === 'string' && this.attrs.delete(name(k)),
      },
    );
  }

  get textContent(): string {
    return this.childNodes.map((n) => n.textContent).join('');
  }
  set textContent(value: string | null) {
    this.replaceChildren(...(value ? [value] : []));
  }

  private adopt(node: Child | string): Child {
    const n = typeof node === 'string' ? new ShimText(node) : node;
    n.parentNode?.removeChild(n);
    n.parentNode = this;
    return n;
  }
  appendChild<T extends Child>(node: T): T {
    this.childNodes.push(this.adopt(node));
    return node;
  }
  insertBefore<T extends Child>(node: T, before: Child | null): T {
    if (!before) return this.appendChild(node);
    this.adopt(node);
    this.childNodes.splice(this.childNodes.indexOf(before), 0, node);
    return node;
  }
  removeChild<T extends Child>(node: T): T {
    const at = this.childNodes.indexOf(node);
    if (at >= 0) this.childNodes.splice(at, 1);
    node.parentNode = null;
    return node;
  }
  append(...nodes: (Child | string)[]): void {
    for (const n of nodes) this.childNodes.push(this.adopt(n));
  }
  prepend(...nodes: (Child | string)[]): void {
    const first = this.firstChild;
    for (const n of nodes) {
      const c = typeof n === 'string' ? new ShimText(n) : n;
      this.insertBefore(c, first);
    }
  }
  replaceChildren(...nodes: (Child | string)[]): void {
    for (const n of [...this.childNodes]) this.removeChild(n);
    this.append(...nodes);
  }
  remove(): void {
    this.parentNode?.removeChild(this);
  }
  before(...nodes: (Child | string)[]): void {
    const p = this.parentNode;
    if (p) for (const n of nodes) p.insertBefore(typeof n === 'string' ? new ShimText(n) : n, this);
  }
  after(...nodes: (Child | string)[]): void {
    const p = this.parentNode;
    if (!p) return;
    const next = this.nextSibling;
    for (const n of nodes) p.insertBefore(typeof n === 'string' ? new ShimText(n) : n, next);
  }
  replaceWith(...nodes: (Child | string)[]): void {
    this.before(...nodes);
    this.remove();
  }
  contains(node: unknown): boolean {
    for (let n = node as Child | null; n; n = n.parentNode) if (n === this) return true;
    return false;
  }
  cloneNode(deep = false): ShimElement {
    const copy = new ShimElement(this.namespaceURI, this.localName, this.ownerDocument);
    for (const [k, v] of this.attrs) copy.attrs.set(k, v);
    copy.style.cssText = this.style.cssText;
    if (deep) for (const n of this.childNodes) copy.appendChild(n.cloneNode(true));
    return copy;
  }

  private *all(): Generator<ShimElement> {
    for (const c of this.children) {
      yield c;
      yield* c.all();
    }
  }
  querySelectorAll(selector: string): ShimElement[] {
    const chains = parse(selector);
    return [...this.all()].filter((e) => chains.some((c) => chainFits(e, c)));
  }
  querySelector(selector: string): ShimElement | null {
    return this.querySelectorAll(selector)[0] ?? null;
  }
  matches(selector: string): boolean {
    return parse(selector).some((c) => chainFits(this, c));
  }
  closest(selector: string): ShimElement | null {
    if (this.matches(selector)) return this;
    for (let e = this.parentNode; e; e = e.parentNode) if (e.matches(selector)) return e;
    return null;
  }

  // No events, no layout and no pointer in a document that nobody sees.
  addEventListener(): void {
    /* nothing happens here */
  }
  removeEventListener(): void {
    /* nothing happens here */
  }
  dispatchEvent(): boolean {
    return true;
  }
  focus(): void {
    /* nothing happens here */
  }
  blur(): void {
    /* nothing happens here */
  }
  setPointerCapture(): void {
    /* nothing happens here */
  }
  releasePointerCapture(): void {
    /* nothing happens here */
  }
  getBoundingClientRect() {
    return { x: 0, y: 0, left: 0, top: 0, right: 0, bottom: 0, width: 0, height: 0 };
  }

  /** The element as XML. */
  get outerHTML(): string {
    return serialize(this);
  }
}

export class ShimDocument {
  readonly documentElement: ShimElement;
  readonly body: ShimElement;
  constructor() {
    this.documentElement = this.createElement('html');
    this.body = this.createElement('body');
    this.documentElement.appendChild(this.body);
  }
  createElementNS(ns: string | null, tag: string): ShimElement {
    return new ShimElement(ns ?? HTML, tag, this);
  }
  createElement(tag: string): ShimElement {
    return new ShimElement(HTML, tag.toLowerCase(), this);
  }
  createTextNode(text: string): ShimText {
    return new ShimText(text);
  }
  querySelector(selector: string): ShimElement | null {
    return this.documentElement.matches(selector) ? this.documentElement : this.documentElement.querySelector(selector);
  }
  querySelectorAll(selector: string): ShimElement[] {
    return this.documentElement.querySelectorAll(selector);
  }
  addEventListener(): void {
    /* nothing happens here */
  }
  removeEventListener(): void {
    /* nothing happens here */
  }
}

/** XML of a node; the namespace is written where it changes, `xlink` on the outer element when it is used. */
export function serialize(node: Child, parentNs: string | null = null): string {
  if (node instanceof ShimText) return escape(node.data);
  const names = node.getAttributeNames();
  let head = node.localName;
  if (node.namespaceURI !== parentNs) head += ` xmlns="${node.namespaceURI}"`;
  if (parentNs === null && node.namespaceURI === SVG && !node.hasAttribute('xmlns:xlink') && usesXlink(node))
    head += ` xmlns:xlink="${XLINK}"`;
  for (const name of names) head += ` ${name}="${escape(node.getAttribute(name) ?? '', true)}"`;
  const body = node.childNodes.map((c) => serialize(c, node.namespaceURI)).join('');
  return body ? `<${head}>${body}</${node.localName}>` : `<${head}/>`;
}
const usesXlink = (node: ShimElement): boolean =>
  [node, ...node.querySelectorAll('*')].some((e) => e.getAttributeNames().some((n) => n.startsWith('xlink:')));

export class ShimSerializer {
  serializeToString(node: Child): string {
    return serialize(node);
  }
}

/**
 * Runs `work` with a document. Where there is a real one (a browser, jsdom), it is used as it is; elsewhere the
 * shim is put in `globalThis` for the time of the call, then taken away.
 */
export function withDocument<T>(work: () => T): T {
  if (typeof globalThis.document !== 'undefined') return work();
  const g = globalThis as { document?: unknown; XMLSerializer?: unknown };
  const before = { document: g.document, XMLSerializer: g.XMLSerializer };
  g.document = new ShimDocument();
  g.XMLSerializer = ShimSerializer;
  try {
    return work();
  } finally {
    if (before.document === undefined) delete g.document;
    else g.document = before.document;
    if (before.XMLSerializer === undefined) delete g.XMLSerializer;
    else g.XMLSerializer = before.XMLSerializer;
  }
}
