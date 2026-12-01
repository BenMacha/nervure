import type { SyncKey } from './context.ts';

/** What one chart of a group tells the others: what is pointed at, or the categories shown. */
export type SyncMessage = { hover: SyncKey | null } | { range: [SyncKey, SyncKey] | null };
type Listener = (message: SyncMessage) => void;

const groups = new Map<string, Set<Listener>>();

/** Joins a group of linked charts. Returns how to leave it; an empty group is forgotten. */
export function joinGroup(name: string, listener: Listener): () => void {
  const members = groups.get(name) ?? new Set<Listener>();
  groups.set(name, members);
  members.add(listener);
  return () => {
    members.delete(listener);
    if (!members.size && groups.get(name) === members) groups.delete(name);
  };
}

/** Tells every other member of the group. */
export function tell(name: string, from: Listener, message: SyncMessage): void {
  groups.get(name)?.forEach((l) => {
    if (l !== from) l(message);
  });
}
