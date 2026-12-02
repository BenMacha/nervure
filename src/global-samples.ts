// Made-up data for every chart and the dashboard templates by trade, as a separate browser file
// (cdn/nervure.samples.min.js): load it after cdn/nervure.min.js and `nervure.sample(kind, seed)` and
// `nervure.template(name)` are there. Kept out of the main file, which it would grow for data only the gallery,
// the editor and the examples need.
import { random, sample, samples } from './samples.ts';
import { template, templates } from './templates.ts';

const scope = globalThis as { nervure?: Record<string, unknown> };
scope.nervure = Object.assign(scope.nervure ?? {}, { random, sample, samples, template, templates });
