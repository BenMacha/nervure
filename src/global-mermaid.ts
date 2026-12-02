// Mermaid text read as nervure specs, as a separate browser file (cdn/nervure.mermaid.min.js): load it after
// cdn/nervure.min.js and `nervure.fromMermaid(text)` and `nervure.parseMermaid(text)` are there.
import { fromMermaid, parseMermaid } from './mermaid.ts';

const scope = globalThis as { nervure?: Record<string, unknown> };
scope.nervure = Object.assign(scope.nervure ?? {}, { fromMermaid, parseMermaid });
