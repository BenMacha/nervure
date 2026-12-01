import { htmlEl } from './dom.ts';
import type { Cell } from './registry.ts';
import type { Theme } from '../types.ts';

/** The data of a chart as an HTML table: names of the columns, then one row each. Style `.nervure-table`. */
export function dataTable(
  rows: Cell[][],
  fmt: (v: number, series?: string) => string,
  theme: Theme,
  caption?: string,
): HTMLTableElement {
  const table = htmlEl(
    'table',
    'nervure-table',
    `border-collapse:collapse;font-size:12px;font-family:${theme.font};color:${theme.label};width:100%`,
  );
  if (caption)
    table.appendChild(
      htmlEl('caption', '', `text-align:start;font-weight:600;color:${theme.strong};padding:4px 0`, caption),
    );
  const [head = [], ...body] = rows;
  const pad = `padding:3px 8px;border-bottom:1px solid ${theme.grid}`;
  const line = (cells: Cell[], top: boolean) => {
    const tr = htmlEl('tr', '');
    cells.forEach((v, j) => {
      const number = typeof v === 'number';
      const th = top || j === 0;
      const cell = htmlEl(
        th ? 'th' : 'td',
        '',
        `${pad};text-align:${number || (top && j > 0) ? 'end' : 'start'};font-weight:${th ? 600 : 400};white-space:nowrap${top ? `;color:${theme.strong}` : ''}`,
        typeof v === 'number' ? fmt(v, String(head[j] ?? '')) : (v ?? ''),
      );
      if (th) cell.setAttribute('scope', top ? 'col' : 'row');
      tr.appendChild(cell);
    });
    return tr;
  };
  const thead = htmlEl('thead', '');
  thead.appendChild(line(head, true));
  const tbody = htmlEl('tbody', '');
  body.forEach((r) => tbody.appendChild(line(r, false)));
  table.append(thead, tbody);
  return table;
}
