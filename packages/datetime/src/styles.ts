// The stylesheet of the picker. Everything a designer changes is a CSS variable on `.nv-dt`.
export const pickerCss = `
.nv-dt{--nv-dt-accent:#e04f39;--nv-dt-accent-ink:#fff;--nv-dt-bg:#fff;--nv-dt-ink:#1b1f24;--nv-dt-muted:#6b7480;--nv-dt-line:#e3e6ea;--nv-dt-hover:#f1f3f5;--nv-dt-range:color-mix(in srgb,var(--nv-dt-accent) 14%,transparent);--nv-dt-radius:10px;--nv-dt-cell:36px;--nv-dt-font:inherit;--nv-dt-shadow:0 10px 30px rgba(0,0,0,.14);box-sizing:border-box;display:inline-flex;max-width:100%;font-family:var(--nv-dt-font);font-size:14px;line-height:1.3;color:var(--nv-dt-ink);background:var(--nv-dt-bg);border:1px solid var(--nv-dt-line);border-radius:var(--nv-dt-radius);user-select:none;-webkit-user-select:none}
.nv-dt *,.nv-dt *::before{box-sizing:border-box}
.nv-dt[data-theme=dark]{--nv-dt-bg:#1c2026;--nv-dt-ink:#eef0f3;--nv-dt-muted:#9aa3ad;--nv-dt-line:#333a43;--nv-dt-hover:#2a3038;--nv-dt-shadow:0 10px 30px rgba(0,0,0,.5)}
@media (prefers-color-scheme:dark){.nv-dt[data-theme=auto]{--nv-dt-bg:#1c2026;--nv-dt-ink:#eef0f3;--nv-dt-muted:#9aa3ad;--nv-dt-line:#333a43;--nv-dt-hover:#2a3038;--nv-dt-shadow:0 10px 30px rgba(0,0,0,.5)}}
:root.dark .nv-dt[data-theme=auto],:root[data-theme=dark] .nv-dt[data-theme=auto]{--nv-dt-bg:#1c2026;--nv-dt-ink:#eef0f3;--nv-dt-muted:#9aa3ad;--nv-dt-line:#333a43;--nv-dt-hover:#2a3038;--nv-dt-shadow:0 10px 30px rgba(0,0,0,.5)}
:root:not(.dark)[data-theme=light] .nv-dt[data-theme=auto]{--nv-dt-bg:#fff;--nv-dt-ink:#1b1f24;--nv-dt-muted:#6b7480;--nv-dt-line:#e3e6ea;--nv-dt-hover:#f1f3f5;--nv-dt-shadow:0 10px 30px rgba(0,0,0,.14)}
.nv-dt-pop{position:absolute;z-index:1000;box-shadow:var(--nv-dt-shadow)}
.nv-dt[hidden]{display:none}
.nv-dt button{font:inherit;color:inherit;background:none;border:0;padding:0;margin:0;cursor:pointer;border-radius:calc(var(--nv-dt-radius) - 4px)}
.nv-dt button:focus-visible,.nv-dt input:focus-visible,.nv-dt select:focus-visible{outline:2px solid var(--nv-dt-accent);outline-offset:1px}
.nv-dt button:disabled{cursor:default;opacity:.35}
.nv-dt-presets{display:flex;flex-direction:column;gap:2px;padding:10px 8px;border-inline-end:1px solid var(--nv-dt-line);min-width:150px}
.nv-dt-presets button{text-align:start;padding:7px 10px;white-space:nowrap}
.nv-dt-presets button:hover{background:var(--nv-dt-hover)}
.nv-dt-presets button[aria-pressed=true]{background:var(--nv-dt-range);color:var(--nv-dt-accent);font-weight:600}
.nv-dt-vertical{flex-direction:column}
.nv-dt-vertical .nv-dt-presets{flex-direction:row;flex-wrap:wrap;border-inline-end:0;border-bottom:1px solid var(--nv-dt-line);min-width:0}
.nv-dt-vertical .nv-dt-months{flex-direction:column}
.nv-dt-tabs{display:flex;flex-wrap:wrap;gap:2px;padding:3px;background:var(--nv-dt-hover);border-radius:var(--nv-dt-radius)}
.nv-dt-tabs button{flex:1;padding:6px 10px;white-space:nowrap;text-transform:capitalize;color:var(--nv-dt-muted)}
.nv-dt-tabs button:hover{color:var(--nv-dt-ink)}
.nv-dt-tabs button[aria-selected=true]{background:var(--nv-dt-bg);color:var(--nv-dt-ink);font-weight:600;box-shadow:0 1px 3px rgba(0,0,0,.14)}
.nv-dt-main{display:flex;flex-direction:column;gap:10px;padding:12px;min-width:0}
.nv-dt-months{display:flex;gap:18px;flex-wrap:wrap}
.nv-dt-month{display:flex;flex-direction:column;gap:6px}
.nv-dt-head{display:flex;align-items:center;gap:4px;min-height:32px}
.nv-dt-title{flex:1;display:flex;justify-content:center;gap:2px;font-weight:600}
.nv-dt-title button{padding:5px 8px;text-transform:capitalize}
.nv-dt-title button:hover,.nv-dt-nav:hover{background:var(--nv-dt-hover)}
.nv-dt-nav{width:32px;height:32px;display:grid;place-items:center;flex:none}
.nv-dt-nav svg{width:16px;height:16px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.nv-dt[dir=rtl] .nv-dt-nav svg{transform:scaleX(-1)}
.nv-dt-nav[data-hide]{visibility:hidden}
.nv-dt-grid{display:grid;grid-template-columns:repeat(7,var(--nv-dt-cell));row-gap:2px}
.nv-dt-grid[data-weeks]{grid-template-columns:28px repeat(7,var(--nv-dt-cell))}
.nv-dt-dow,.nv-dt-wk{display:grid;place-items:center;height:28px;font-size:12px;color:var(--nv-dt-muted);text-transform:capitalize}
.nv-dt-wk{height:var(--nv-dt-cell);font-variant-numeric:tabular-nums}
.nv-dt-day{height:var(--nv-dt-cell);font-variant-numeric:tabular-nums;position:relative}
.nv-dt-day:hover:not(:disabled){background:var(--nv-dt-hover)}
.nv-dt-day.is-out{color:var(--nv-dt-muted);opacity:.55}
.nv-dt-day.is-today::after{content:"";position:absolute;inset-inline:0;bottom:5px;margin:auto;width:4px;height:4px;border-radius:50%;background:var(--nv-dt-accent)}
.nv-dt-day.is-in{background:var(--nv-dt-range);border-radius:0}
.nv-dt-day.is-start,.nv-dt-day.is-end,.nv-dt-day.is-on{background:var(--nv-dt-accent);color:var(--nv-dt-accent-ink);opacity:1}
.nv-dt-day.is-start:hover,.nv-dt-day.is-end:hover,.nv-dt-day.is-on:hover{background:var(--nv-dt-accent)}
.nv-dt-day.is-start.is-in{border-start-end-radius:0;border-end-end-radius:0}
.nv-dt-day.is-end.is-in{border-start-start-radius:0;border-end-start-radius:0}
.nv-dt-day.is-on.is-today::after,.nv-dt-day.is-start.is-today::after,.nv-dt-day.is-end.is-today::after{background:var(--nv-dt-accent-ink)}
.nv-dt-day:disabled{text-decoration:line-through}
.nv-dt-cells{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;min-width:calc(var(--nv-dt-cell) * 7)}
.nv-dt-cells[data-view=quarters]{grid-template-columns:repeat(2,1fr)}
.nv-dt-cell{padding:14px 6px;text-transform:capitalize;font-variant-numeric:tabular-nums}
.nv-dt-cell small{display:block;font-size:11px;color:var(--nv-dt-muted);margin-top:2px;text-transform:none}
.nv-dt-cell:hover:not(:disabled){background:var(--nv-dt-hover)}
.nv-dt-cell.is-on{background:var(--nv-dt-accent);color:var(--nv-dt-accent-ink)}
.nv-dt-cell.is-on small{color:inherit;opacity:.85}
.nv-dt-cell.is-now{box-shadow:inset 0 0 0 1px var(--nv-dt-accent)}
.nv-dt-times{display:flex;flex-wrap:wrap;gap:8px 18px;padding-top:10px;border-top:1px solid var(--nv-dt-line)}
.nv-dt-time{display:flex;align-items:center;gap:4px}
.nv-dt-time>span:first-child{color:var(--nv-dt-muted);font-size:12px;margin-inline-end:4px}
.nv-dt-time input{width:46px;height:32px;text-align:center;font:inherit;font-variant-numeric:tabular-nums;color:inherit;background:var(--nv-dt-bg);border:1px solid var(--nv-dt-line);border-radius:calc(var(--nv-dt-radius) - 4px);padding:0;user-select:text;-webkit-user-select:text}
.nv-dt-time button{height:32px;padding:0 8px;border:1px solid var(--nv-dt-line)}
.nv-dt-zone{display:flex;align-items:center;gap:8px;font-size:12px;color:var(--nv-dt-muted)}
.nv-dt-zone select{flex:1;min-width:0;height:30px;font:inherit;color:var(--nv-dt-ink);background:var(--nv-dt-bg);border:1px solid var(--nv-dt-line);border-radius:calc(var(--nv-dt-radius) - 4px);padding:0 6px}
.nv-dt-foot{display:flex;gap:6px;justify-content:space-between;padding-top:10px;border-top:1px solid var(--nv-dt-line)}
.nv-dt-foot div{display:flex;gap:6px}
.nv-dt-foot button{padding:6px 10px}
.nv-dt-foot button:hover{background:var(--nv-dt-hover)}
.nv-dt-foot .nv-dt-apply{background:var(--nv-dt-accent);color:var(--nv-dt-accent-ink)}
.nv-dt-foot .nv-dt-apply:hover{background:var(--nv-dt-accent);filter:brightness(1.08)}
@media (max-width:520px){.nv-dt{flex-direction:column}.nv-dt-presets{flex-direction:row;flex-wrap:wrap;border-inline-end:0;border-bottom:1px solid var(--nv-dt-line);min-width:0}.nv-dt{--nv-dt-cell:clamp(30px,calc((100vw - 60px)/7),36px)}}
@media (prefers-reduced-motion:no-preference){.nv-dt-day,.nv-dt-cell,.nv-dt button{transition:background-color .12s,color .12s}}
`;
