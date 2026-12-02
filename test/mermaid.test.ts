import { afterEach, describe, expect, it } from 'vitest';
import { createChart } from '../src/index.ts';
import { fromMermaid, parseMermaid } from '../src/mermaid.ts';
import { renderToSVG } from '../src/render.ts';
import type {
  ChartSpec,
  ErSpec,
  EventsSpec,
  FlowchartSpec,
  GanttSpec,
  JourneySpec,
  KanbanSpec,
  MindMapSpec,
  PieSpec,
  QuadrantSpec,
  SankeySpec,
  SequenceSpec,
  XYSpec,
} from '../src/types.ts';

const at = (w: number, h: number) => {
  const d = document.createElement('div');
  Object.defineProperties(d, { clientWidth: { value: w }, clientHeight: { value: h } });
  document.body.appendChild(d);
  return d;
};
afterEach(() => {
  document.body.replaceChildren();
});

/** Draws a spec at three sizes and as a standalone SVG: nothing broken. */
function draws(spec: ChartSpec): void {
  for (const [w, h] of [
    [640, 360],
    [300, 220],
    [90, 60],
  ]) {
    const c = createChart(at(w, h), spec, { animation: false });
    expect(c.svg.outerHTML).not.toMatch(/NaN|Infinity|undefined/);
    expect(c.svg.outerHTML).not.toMatch(/(width|height|r|rx|ry)="-/);
    expect(c.toCSV()).not.toMatch(/NaN|undefined/);
    c.destroy();
  }
  expect(renderToSVG(spec)).not.toMatch(/NaN|Infinity|undefined|\[object/);
}

function read<T extends ChartSpec>(text: string, type: T['type']): T {
  const r = parseMermaid(text);
  expect(r, text).not.toBeNull();
  expect(r!.spec.type).toBe(type);
  draws(r!.spec);
  return r!.spec as T;
}

const FLOW = `flowchart TD
    A[Christmas] -->|Get money| B(Go shopping)
    B --> C{Let me think}
    C -->|One| D[Laptop]
    C -->|Two| E[iPhone]
    C -->|Three| F[fa:fa-car Car]`;

describe('flowchart', () => {
  it('reads nodes, shapes, labels and directions', () => {
    const s = read<FlowchartSpec>(FLOW, 'flowchart');
    expect(s.direction).toBe('down');
    expect(s.nodes).toHaveLength(6);
    expect(s.nodes[0]).toEqual({ id: 'A', label: 'Christmas', shape: 'box' });
    expect(s.nodes[1].shape).toBe('round');
    expect(s.nodes[2]).toEqual({ id: 'C', label: 'Let me think', shape: 'diamond' });
    expect(s.links[0]).toEqual({ from: 'A', to: 'B', label: 'Get money' });
    expect(s.links).toHaveLength(5);
  });
  it('reads every kind of link and node', () => {
    const s = read<FlowchartSpec>(
      `graph LR;
  A((Start)) --> B([Stadium]) --- C[[Sub]]
  C -.-> D[(Database)]
  D == bold text ==> E{{Prepare}}
  E -- plain text --> F[/Input/]
  F -. dotted text .-> G[\\Output\\]
  G <--> H>Flag]
  H --o I(((Double)))
  I --x J
  J ~~~ K
  A & B --> L & M
  N@{ shape: diam, label: "New syntax" } --> A`,
      'flowchart',
    );
    expect(s.direction).toBe('right');
    const shape = (id: string) => s.nodes.find((n) => n.id === id)?.shape;
    expect([shape('A'), shape('B'), shape('C'), shape('D'), shape('E'), shape('F'), shape('G'), shape('I')]).toEqual([
      'circle',
      'round',
      'box',
      'data',
      'hexagon',
      'data',
      'data',
      'circle',
    ]);
    expect(s.nodes.find((n) => n.id === 'N')).toEqual({ id: 'N', label: 'New syntax', shape: 'diamond' });
    const link = (a: string, b: string) => s.links.find((l) => l.from === a && l.to === b);
    expect(link('C', 'D')).toEqual({ from: 'C', to: 'D', dashed: true });
    expect(link('D', 'E')?.label).toBe('bold text');
    expect(link('E', 'F')?.label).toBe('plain text');
    expect(link('F', 'G')).toEqual({ from: 'F', to: 'G', label: 'dotted text', dashed: true });
    expect(link('J', 'K')).toBeUndefined();
    expect(s.nodes.some((n) => n.id === 'K')).toBe(true);
    expect(s.links.filter((l) => l.to === 'L' || l.to === 'M')).toHaveLength(4);
  });
  it('flattens subgraphs, keeps colours, reads French text and character codes', () => {
    const r = parseMermaid(`%%{init: {"theme": "forest"}}%%
flowchart LR
  %% a comment
  subgraph prod [Production]
    direction TB
    a1["Équipe « ventes »"]:::chaud --> a2("Prêt à l'emploi #quot;v2#quot;")
  end
  subgraph Recette
    b1 --> b2
  end
  a2 --> Recette
  classDef chaud fill:#f96,stroke:#333
  style b1 fill:#bbf,stroke:#f66,stroke-width:2px
  linkStyle 0 stroke:#ff3,stroke-width:4px
  click a1 "https://example.com"`);
    expect(r).not.toBeNull();
    const s = r!.spec as FlowchartSpec;
    expect(s.nodes.find((n) => n.id === 'a1')).toEqual({
      id: 'a1',
      label: 'Équipe « ventes »',
      shape: 'box',
      color: '#f96',
    });
    expect(s.nodes.find((n) => n.id === 'a2')?.label).toBe('Prêt à l\'emploi "v2"');
    expect(s.nodes.find((n) => n.id === 'b1')?.color).toBe('#bbf');
    expect(s.nodes.find((n) => n.id === 'Recette')?.label).toBe('Recette');
    expect(r!.warnings.join()).toMatch(/Subgraph/);
    draws(s);
  });
  it('takes line breaks, Markdown strings and labels with brackets', () => {
    const s = read<FlowchartSpec>(
      'flowchart TB\n  A["`**Bold** start`"] --> B[One<br/>two]\n  B --> C(call f(x))\n  C --> D{"Is it [ok]?"}',
      'flowchart',
    );
    expect(s.nodes.map((n) => n.label)).toEqual(['Bold start', 'One two', 'call f(x)', 'Is it [ok]?']);
  });
  it('reads a whole graph on one line', () => {
    const s = read<FlowchartSpec>('graph TD; A-->B; B-->C;', 'flowchart');
    expect(s.links).toHaveLength(2);
  });
});

describe('sequence', () => {
  it('reads participants, aliases, arrows and blocks', () => {
    const r = parseMermaid(`sequenceDiagram
    autonumber
    participant A as Alice
    actor J as John
    A->>+J: Hello John, how are you?
    loop Every minute
        J-->>-A: Great!
    end
    alt is sick
        A-)J: Not so good :(
    else is well
        A-xJ: Feeling fresh
    end
    Note right of J: Rational thoughts
    J->>Bob: Bonjour, ça va ?
    Bob-->J: Oui`);
    expect(r).not.toBeNull();
    const s = r!.spec as SequenceSpec;
    expect(s.actors).toEqual(['Alice', 'John', 'Bob']);
    expect(s.messages[0]).toEqual({ from: 'Alice', to: 'John', text: '1. Hello John, how are you?' });
    expect(s.messages[1]).toEqual({ from: 'John', to: 'Alice', text: '2. Great!', dashed: true });
    expect(s.messages[2].text).toBe('3. Not so good :(');
    expect(s.messages).toHaveLength(6);
    expect(s.messages[5].dashed).toBe(true);
    expect(r!.warnings.join(' ')).toMatch(/Notes/);
    draws(s);
  });
});

describe('gantt', () => {
  it('reads dates, durations, ids, after, until and tags', () => {
    const s = read<GanttSpec>(
      `gantt
    title A Gantt Diagram
    dateFormat YYYY-MM-DD
    excludes weekends
    section Section
        A task          :done, a1, 2024-01-01, 30d
        Another task    :active, after a1, 20d
    section Another
        Task in Another :crit, 2024-01-12, 12d
        another task    :24d
        Until           :u1, 2024-03-01, until a1
        Release         :milestone, m1, after a1, 0d
        Two weeks       :w1, 2024-02-01, 2w`,
      'gantt',
    );
    const day = (iso: string) => Date.parse(`${iso}T00:00:00Z`);
    expect(s.heading).toBe('A Gantt Diagram');
    expect(s.tasks[0]).toEqual({
      id: 'a1',
      name: 'A task',
      start: day('2024-01-01'),
      end: day('2024-01-31'),
      progress: 1,
    });
    expect(s.tasks[1]).toMatchObject({ start: day('2024-01-31'), end: day('2024-02-20'), after: ['a1'] });
    expect(s.tasks[2].color).toBeTruthy();
    expect(s.tasks[3]).toMatchObject({ start: day('2024-01-24'), end: day('2024-02-17') });
    expect(s.tasks[5]).toMatchObject({ id: 'm1', start: day('2024-01-31') });
    expect(s.tasks[5].end).toBeUndefined();
    expect(s.tasks[6].end).toBe(day('2024-02-15'));
  });
  it('follows dateFormat, with hours', () => {
    const s = read<GanttSpec>(
      `gantt
  dateFormat DD/MM/YYYY HH:mm
  Préparation : p, 02/12/2026 09:00, 3h
  Réunion     : after p, 90m
  Fin         : 02/12/2026 10:00, 02/12/2026 16:30`,
      'gantt',
    );
    expect(s.tasks[0].start).toBe(Date.UTC(2026, 11, 2, 9));
    expect(s.tasks[1].end).toBe(Date.UTC(2026, 11, 2, 13, 30));
    expect(s.tasks[2].end).toBe(Date.UTC(2026, 11, 2, 16, 30));
  });
  it('gives up on a date it cannot read', () => {
    expect(fromMermaid('gantt\n  dateFormat YYYY-MM-DD\n  Task : 01/02/2024, 3d')).toBeNull();
    expect(fromMermaid('gantt\n  Task : after nowhere, 3d')).toBeNull();
  });
});

describe('timeline', () => {
  it('reads periods and their events', () => {
    const s = read<EventsSpec>(
      `timeline
    title History of Social Media Platform
    section Early days
      2002 : LinkedIn
      2004 : Facebook
           : Google
    section Later
      2005 : YouTube
      2006 : Twitter : Pinterest`,
      'events',
    );
    expect(s.title).toBe('History of Social Media Platform');
    expect(s.data).toEqual([
      { date: '2002', text: 'LinkedIn' },
      { date: '2004', text: 'Facebook · Google' },
      { date: '2005', text: 'YouTube' },
      { date: '2006', text: 'Twitter · Pinterest' },
    ]);
  });
});

describe('mindmap', () => {
  it('builds the tree from the indentation, with shapes and icons', () => {
    const s = read<MindMapSpec>(
      `mindmap
  root((mindmap))
    Origins
      Long history
      ::icon(fa fa-book)
      Popularisation
        British popular psychology author Tony Buzan
    Research
      On effectiveness<br/>and features
      On Automatic creation
        Uses
            Creative techniques
            Strategic planning
    Tools
      id1[Pen and paper]
      id2))Mermaid((
      id3{{Hexagone}}:::urgent`,
      'mindmap',
    );
    expect(s.root.name).toBe('mindmap');
    expect(s.root.children?.map((c) => c.name)).toEqual(['Origins', 'Research', 'Tools']);
    expect(s.root.children?.[0].children?.map((c) => c.name)).toEqual(['Long history', 'Popularisation']);
    expect(s.root.children?.[1].children?.[0].name).toBe('On effectiveness and features');
    expect(s.root.children?.[1].children?.[1].children?.[0].children).toHaveLength(2);
    expect(s.root.children?.[2].children?.map((c) => c.name)).toEqual(['Pen and paper', 'Mermaid', 'Hexagone']);
  });
  it('works with tabs', () => {
    const s = read<MindMapSpec>('mindmap\n\tRacine\n\t\tUn\n\t\tDeux\n\t\t\tTrois', 'mindmap');
    expect(s.root.children?.[1].children?.[0].name).toBe('Trois');
  });
});

describe('pie', () => {
  it('reads slices, the title on the header and showData', () => {
    const s = read<PieSpec>(
      `pie showData title Key elements in Product X
    "Calcium" : 42.96
    "Potassium" : 50.05
    "Magnesium" : 10.01
    "Iron" :  5`,
      'pie',
    );
    expect(s.heading).toBe('Key elements in Product X');
    expect(s.data).toEqual([
      { name: 'Calcium', value: 42.96 },
      { name: 'Potassium', value: 50.05 },
      { name: 'Magnesium', value: 10.01 },
      { name: 'Iron', value: 5 },
    ]);
  });
  it('reads a title line and accented labels', () => {
    const s = read<PieSpec>('pie\n  title Répartition\n  "Été" : 3\n  "Hiver" : 1', 'pie');
    expect(s.title).toBe('Répartition');
    expect(s.data[0].name).toBe('Été');
  });
});

describe('journey', () => {
  it('reads tasks, scores and actors', () => {
    const s = read<JourneySpec>(
      `journey
    title My working day
    section Go to work
      Make tea: 5: Me
      Go upstairs: 3: Me
      Do work: 1: Me, Cat
    section Go home
      Go downstairs: 5: Me
      Sit down: 5: Me`,
      'journey',
    );
    expect(s.stages).toHaveLength(5);
    expect(s.stages[2]).toEqual({ name: 'Do work', score: 1, touchpoints: ['Me', 'Cat'] });
  });
});

describe('quadrant', () => {
  it('puts the quadrants in place and keeps the 0 to 1 range', () => {
    const s = read<QuadrantSpec>(
      `quadrantChart
    title Reach and engagement of campaigns
    x-axis Low Reach --> High Reach
    y-axis Low Engagement --> High Engagement
    quadrant-1 We should expand
    quadrant-2 Need to promote
    quadrant-3 Re-evaluate
    quadrant-4 May be improved
    Campaign A: [0.3, 0.6]
    Campaign B: [0.45, 0.23] radius: 10, color: #ff3300
    Campaign C:::red: [0.57, 0.69]
    classDef red color: #cc0000, radius: 12`,
      'quadrant',
    );
    expect(s.zones).toEqual(['Need to promote', 'We should expand', 'May be improved', 'Re-evaluate']);
    expect(s.xLabel).toBe('Low Reach → High Reach');
    expect(s.xRange).toEqual([0, 1]);
    expect(s.data[1]).toEqual({ name: 'Campaign B', x: 0.45, y: 0.23, color: '#ff3300' });
    expect(s.data[2].color).toBe('#cc0000');
  });
});

describe('er', () => {
  it('reads entities, attributes, aliases and both ends of each relation', () => {
    const s = read<ErSpec>(
      `erDiagram
    CUSTOMER ||--o{ ORDER : places
    ORDER ||--|{ LINE-ITEM : contains
    CUSTOMER }|..|{ DELIVERY-ADDRESS : uses
    p[Person] one or more to zero or one CAR : "drives"
    CUSTOMER {
        string name
        string custNumber PK "the number"
        string[] tags
    }
    ORDER {
        int orderNumber PK
        string customer FK, UK
    }`,
      'er',
    );
    expect(s.entities.map((e) => e.name)).toEqual([
      'CUSTOMER',
      'ORDER',
      'LINE-ITEM',
      'DELIVERY-ADDRESS',
      'Person',
      'CAR',
    ]);
    expect(s.entities[0].fields).toEqual(['name: string', 'custNumber: string (PK)', 'tags: string[]']);
    expect(s.entities[1].fields[1]).toBe('customer: string (FK,UK)');
    expect(s.relations[0]).toEqual({ from: 'CUSTOMER', to: 'ORDER', label: 'places (1 to 0..n)' });
    expect(s.relations[2].label).toBe('uses (1..n to 1..n)');
    expect(s.relations[3]).toEqual({ from: 'Person', to: 'CAR', label: 'drives (1..n to 0..1)' });
  });
});

describe('kanban', () => {
  it('reads columns, cards and their fields', () => {
    const s = read<KanbanSpec>(
      `---
config:
  kanban:
    ticketBaseUrl: 'https://example.com/#TICKET#'
---
kanban
  Todo
    [Create Documentation]
    docs[Create Blog about the new diagram]
  [In progress]
    id6[Create renderer so that it works in all cases]
  id9[Ready for deploy]
    id8[Design grammar]@{ assigned: 'knsv' }
  id10[Ready for test]
    id4[Create parsing tests]@{ ticket: MC-2038, assigned: 'K.Sveidqvist', priority: 'High' }
  id11[Done]
    id5[define getData]`,
      'kanban',
    );
    expect(s.columns.map((c) => c.name)).toEqual(['Todo', 'In progress', 'Ready for deploy', 'Ready for test', 'Done']);
    expect(s.columns[0].cards.map((c) => c.title)).toEqual([
      'Create Documentation',
      'Create Blog about the new diagram',
    ]);
    expect(s.columns[2].cards[0]).toEqual({ title: 'Design grammar', owner: 'knsv' });
    expect(s.columns[3].cards[0]).toEqual({ title: 'Create parsing tests', tag: 'MC-2038', owner: 'K.Sveidqvist' });
  });
});

describe('xychart and sankey', () => {
  it('reads bars, lines and the axes', () => {
    const s = read<XYSpec>(
      `xychart-beta
    title "Sales Revenue"
    x-axis [jan, feb, mar, apr]
    y-axis "Revenue (in $)" 4000 --> 11000
    bar [5000, 6000, 7500, 8200]
    line "Trend" [5000, 6000, 7500, 8200]`,
      'xy',
    );
    expect(s.categories).toEqual(['jan', 'feb', 'mar', 'apr']);
    expect(s.axes).toEqual([{ title: 'Revenue (in $)', min: 4000, max: 11000 }]);
    expect(s.series.map((x) => x.kind)).toEqual(['bar', 'line']);
    expect(s.series[1].name).toBe('Trend');
  });
  it('reads CSV links', () => {
    const s = read<SankeySpec>(
      'sankey-beta\n\nAgricultural waste,Bio-conversion,124.729\n"Électricité, réseau",Homes,24\nBio-conversion,Losses,26.862',
      'sankey',
    );
    expect(s.links[1]).toEqual({ source: 'Électricité, réseau', target: 'Homes', value: 24 });
  });
});

describe('around the diagram', () => {
  it('takes a fence, front matter, CRLF and accessibility lines', () => {
    const r = parseMermaid(
      '```mermaid\r\n---\r\ntitle: "Mon schéma"\r\n---\r\nflowchart LR\r\n  accTitle: Short\r\n  accDescr {\r\n    Two lines\r\n    of text\r\n  }\r\n  A --> B\r\n```\r\n',
    );
    expect(r?.kind).toBe('flowchart');
    expect(r?.spec.heading).toBe('Mon schéma');
    expect(r?.spec.title).toBe('Short');
    expect(r?.spec.description).toBe('Two lines of text');
  });
  it('gives null, never an error, for what it does not know', () => {
    for (const text of [
      '',
      '   \n  ',
      'classDiagram\n  Animal <|-- Duck',
      'stateDiagram-v2\n  [*] --> Still',
      'gitGraph\n  commit',
      'not mermaid at all',
      'flowchart TD\n  A --> B\n  this is not a link ?!',
      'sequenceDiagram\n  Alice says hello',
      'pie\n  "A" : many',
      'pie',
      'erDiagram\n  CUSTOMER {\n    string name',
      'flowchart TD\n  A --> B\n  end',
      'gantt\n  Task : 3d',
      'quadrantChart\n  A: 0.3, 0.4',
      'sankey-beta\n  a,b',
    ])
      expect(fromMermaid(text), text).toBeNull();
    expect(fromMermaid(42 as unknown as string)).toBeNull();
  });
  it('gives the kind and the warnings', () => {
    const r = parseMermaid('sequenceDiagram\n  A->>B: hi\n  Note over A,B: shared');
    expect(r?.kind).toBe('sequence');
    expect(r?.warnings).toHaveLength(1);
  });
});

describe('sequence aliases', () => {
  it('finds a participant by the name it is shown with', () => {
    const s = fromMermaid(
      'sequenceDiagram\n  participant "Web App" as W\n  W->>API: GET /users\n  API-->>W: 200 OK',
    ) as SequenceSpec;
    expect(s.actors).toEqual(['W', 'API']);
    expect(s.messages).toHaveLength(2);
  });
});

describe('xychart as assistants write it', () => {
  it('reads spaces between thousands, an unquoted title and axis titles of several words', () => {
    const s = read<XYSpec>(
      `xychart-beta
    title Chiffre d'affaires par année
    x-axis "Année" [2022, 2023, 2024]
    y-axis Montant en euros 0 --> 500 000
    bar "CA" [335 678, 412 000, 1 250]
    line [300 000, 400 000, 450 000]`,
      'xy',
    );
    expect(s.heading).toBe("Chiffre d'affaires par année");
    expect(s.categories).toEqual(['2022', '2023', '2024']);
    expect(s.xTitle).toBe('Année');
    expect(s.axes).toEqual([{ title: 'Montant en euros', min: 0, max: 500000 }]);
    expect(s.series[0]).toEqual({ name: 'CA', kind: 'bar', data: [335678, 412000, 1250] });
    expect(s.series[1].data).toEqual([300000, 400000, 450000]);
  });
  it('reads a numeric x axis with a title', () => {
    const s = read<XYSpec>('xychart-beta\n  x-axis "Week" 1 --> 4\n  line [3, 5, 4, 6]', 'xy');
    expect(s.categories).toEqual(['1', '2', '3', '4']);
    expect(s.xTitle).toBe('Week');
  });
  it('reads a chart without its header', () => {
    const r = parseMermaid('title Ventes\nx-axis [jan, feb, mar]\nbar [10, 20, 30]\nline [12, 18, 33]');
    expect(r?.kind).toBe('xychart');
    expect(r?.spec.type).toBe('xy');
    expect((r?.spec as XYSpec).series).toHaveLength(2);
    expect(r?.warnings.join()).toMatch(/header/);
    draws(r!.spec);
  });
  it('reads one value per line, its text naming the category', () => {
    const s = read<XYSpec>(
      `xychart-beta
  title Ventes
  x-axis "Année"
  y-axis "Ventes" 0 --> 500000
  bar 335678 "2023"
  bar 412 000 "2024"
  bar "2025" 450000
  line 300000 "2023"
  line 380000 "2024"
  line 420000 "2025"`,
      'xy',
    );
    expect(s.categories).toEqual(['2023', '2024', '2025']);
    expect(s.series.map((x) => [x.kind, x.data])).toEqual([
      ['bar', [335678, 412000, 450000]],
      ['line', [300000, 380000, 420000]],
    ]);
  });
  it('still gives null for what is not an XY chart', () => {
    for (const text of [
      'x-axis [a, b]\nbar [1, 2]\nsomething else',
      'xychart-beta\n  bar [1, two]',
      'xychart-beta\n  y-axis [a, b]\n  bar [1, 2]',
      'bar [1, 2]',
    ])
      expect(fromMermaid(text), text).toBeNull();
  });
});
