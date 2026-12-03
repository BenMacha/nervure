// Mermaid diagram text turned into a nervure spec, so that diagrams written by people or by assistants draw
// with nervure. Kept out of the main entry: import it from `@nervure/chart/mermaid`.
import type { ChartSpec } from './types.ts';
import { prepare, warn, type Context, type FamilyParser } from './mermaid/common.ts';
import { parseFlowchart } from './mermaid/flowchart.ts';
import { parseSequence } from './mermaid/sequence.ts';
import { parseGantt } from './mermaid/gantt.ts';
import { parseTimeline } from './mermaid/timeline.ts';
import { parseKanban, parseMindmap } from './mermaid/tree.ts';
import { looksLikeXYChart, parseJourney, parsePie, parseQuadrant, parseSankey, parseXYChart } from './mermaid/data.ts';
import { parseEr } from './mermaid/er.ts';

/** The Mermaid diagram a spec was read from. */
export type MermaidKind =
  | 'flowchart'
  | 'sequence'
  | 'gantt'
  | 'timeline'
  | 'mindmap'
  | 'pie'
  | 'journey'
  | 'quadrant'
  | 'er'
  | 'kanban'
  | 'xychart'
  | 'sankey';

export interface MermaidResult {
  spec: ChartSpec;
  kind: MermaidKind;
  /** What the diagram had and the chart leaves out or draws another way (notes, subgraph frames, sections…). */
  warnings: string[];
}

const FAMILIES: [RegExp, MermaidKind, FamilyParser][] = [
  [/^(flowchart|graph|flowchart-elk)$/, 'flowchart', parseFlowchart],
  [/^sequenceDiagram$/, 'sequence', parseSequence],
  [/^gantt$/, 'gantt', parseGantt],
  [/^timeline$/, 'timeline', parseTimeline],
  [/^mindmap$/, 'mindmap', parseMindmap],
  [/^pie$/, 'pie', parsePie],
  [/^journey$/, 'journey', parseJourney],
  [/^quadrantChart$/, 'quadrant', parseQuadrant],
  [/^erDiagram$/, 'er', parseEr],
  [/^kanban$/, 'kanban', parseKanban],
  [/^xychart(-beta)?$/, 'xychart', parseXYChart],
  [/^sankey(-beta)?$/, 'sankey', parseSankey],
];

/**
 * Reads Mermaid text: the spec, the kind of diagram, and what was left out. Null, never an error, for a diagram
 * this reader does not know or a line it does not understand: draw those with Mermaid itself.
 */
export function parseMermaid(text: string): MermaidResult | null {
  if (typeof text !== 'string') return null;
  try {
    const { lines, title, accTitle, accDescr } = prepare(text);
    if (!lines.length) return null;
    const header = lines[0].text;
    const word = /^[^\s;]+/.exec(header)![0];
    const context: Context = { warnings: [] };
    const family = FAMILIES.find(([r]) => r.test(word));
    let found: [MermaidKind, ChartSpec | null];
    if (family) found = [family[1], family[2](header, lines.slice(1), context)];
    // An XY chart written without its header, as assistants sometimes do.
    else if (looksLikeXYChart(lines)) {
      warn(context, 'The xychart-beta header is missing: read as an XY chart.');
      found = ['xychart', parseXYChart('', lines, context)];
    } else return null;
    const [kind, spec] = found;
    if (!spec) return null;
    const shown = title ?? context.title;
    if (shown) {
      spec.heading = shown;
      spec.title = shown;
    }
    if (accTitle) spec.title = accTitle;
    if (accDescr) spec.description = accDescr;
    return { spec, kind, warnings: context.warnings };
  } catch {
    return null;
  }
}

/**
 * A nervure spec from Mermaid text, or null when the diagram is not one nervure draws:
 * `fromMermaid(text) ?? drawWithMermaid(text)`.
 */
export const fromMermaid = (text: string): ChartSpec | null => parseMermaid(text)?.spec ?? null;

export type { ChartSpec } from './types.ts';
