import { dateUses } from './uses.ts';

// One page per use of the date picker, made from uses.ts
export default {
  paths: () => dateUses.map((u) => ({ params: { use: u.slug, ...u } })),
};
