import type { NervurePlugin } from '../types.ts';

const global = new Map<string, NervurePlugin>();

/**
 * Runs a plugin on every chart drawn from now on, before the plugins of each chart.
 * A plugin with the same `id` replaces the one before. Returns what removes it.
 */
export function registerPlugin(plugin: NervurePlugin): () => void {
  global.set(plugin.id, plugin);
  return () => {
    if (global.get(plugin.id) === plugin) global.delete(plugin.id);
  };
}

/** Plugins of a chart: the global ones, then its own; one by `id`. */
export function pluginsOf(own: NervurePlugin[] = []): NervurePlugin[] {
  const all = new Map(global);
  for (const p of own) all.set(p.id, p);
  return [...all.values()];
}
