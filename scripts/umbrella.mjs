// Builds packages/nervure, the `nervure` package: the whole family in one install. It holds no code of its
// own: each entry re-exports the same entry of @nervure/chart (`nervure/react` is `@nervure/chart/react`),
// `nervure/icons…` re-exports @nervure/icons, the bin starts the MCP server of @nervure/chart, and the
// one-file builds are copied to cdn/ so that `cdn.jsdelivr.net/npm/nervure@0.x` keeps answering.
// Run after `npm run build` (root) and the build of packages/icons.
import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';

const out = 'packages/nervure';
const chart = JSON.parse(readFileSync('package.json', 'utf8'));
const icons = JSON.parse(readFileSync('packages/icons/package.json', 'utf8'));
const pkgPath = join(out, 'package.json');
const pkg = JSON.parse(readFileSync(pkgPath, 'utf8'));

for (const dir of ['dist', 'cdn']) rmSync(join(out, dir), { recursive: true, force: true });

const hasDefault = (dts) => existsSync(dts) && /\bexport default\b|\bas default\b/.test(readFileSync(dts, 'utf8'));

// One re-export file (.js and .d.ts) for `target`, made of `from`
function reexport(target, from, dts) {
  const file = join(out, 'dist', target);
  mkdirSync(dirname(file), { recursive: true });
  const body = `export * from '${from}';\n${hasDefault(dts) ? `export { default } from '${from}';\n` : ''}`;
  writeFileSync(`${file}.js`, body);
  writeFileSync(`${file}.d.ts`, body);
}

const exports = {};
const entry = (key, file) => {
  exports[key] = { types: `./dist/${file}.d.ts`, default: `./dist/${file}.js` };
};

// The entries of @nervure/chart, one by one
for (const [key, value] of Object.entries(chart.exports)) {
  if (key === './package.json' || key === './mcp' || key.includes('*')) continue;
  const name = key === '.' ? 'index' : key.slice(2);
  const from = key === '.' ? chart.name : `${chart.name}/${key.slice(2)}`;
  reexport(name, from, value.types);
  entry(key, name);
}

// Every chart module (`nervure/charts/basic/bar`)
const walk = (dir) =>
  readdirSync(dir, { withFileTypes: true }).flatMap((d) =>
    d.isDirectory() ? walk(join(dir, d.name)) : [join(dir, d.name)],
  );
for (const file of walk('dist/charts').filter((f) => f.endsWith('.js'))) {
  const rel = relative('dist', file).replace(/\.js$/, '');
  reexport(rel, `${chart.name}/${rel}`, file.replace(/\.js$/, '.d.ts'));
}
exports['./charts/*'] = { types: './dist/charts/*.d.ts', default: './dist/charts/*.js' };

// @nervure/icons under nervure/icons: the main entry, then core, element, react, vue and each icon
if (!existsSync('packages/icons/dist'))
  throw new Error('Build packages/icons first (npm --prefix packages/icons run build).');
reexport('icons/index', icons.name, 'packages/icons/dist/index.d.ts');
exports['./icons'] = { types: './dist/icons/index.d.ts', default: './dist/icons/index.js' };
for (const name of ['core', 'element', 'react', 'vue'])
  reexport(`icons/${name}`, `${icons.name}/${name}`, `packages/icons/dist/${name}.d.ts`);
for (const file of readdirSync('packages/icons/dist/icons').filter((f) => f.endsWith('.js'))) {
  const name = file.replace(/\.js$/, '');
  // dist/icons/index.js gathers the icons for the main entry: nervure/icons already gives it
  if (name === 'index') continue;
  if (['core', 'element', 'react', 'vue'].includes(name)) throw new Error(`An icon may not be called ${name}`);
  reexport(`icons/${name}`, `${icons.name}/icons/${name}`, `packages/icons/dist/icons/${name}.d.ts`);
}
exports['./icons/*'] = { types: './dist/icons/*.d.ts', default: './dist/icons/*.js' };
exports['./package.json'] = './package.json';

// The one-file builds, at the same place as before
mkdirSync(join(out, 'cdn'), { recursive: true });
for (const file of readdirSync('cdn')) copyFileSync(join('cdn', file), join(out, 'cdn', file));
for (const file of readdirSync('packages/icons/cdn'))
  copyFileSync(join('packages/icons/cdn', file), join(out, 'cdn', file));
copyFileSync('LICENSE', join(out, 'LICENSE'));

// Same release as the chart package, the icons at the version of their folder
pkg.version = chart.version;
pkg.dependencies = { [chart.name]: chart.version, [icons.name]: icons.version };
pkg.peerDependencies = chart.peerDependencies;
pkg.peerDependenciesMeta = chart.peerDependenciesMeta;
pkg.sideEffects = [
  ...chart.sideEffects.filter((p) => p.startsWith('./dist/')),
  './dist/icons/index.js',
  './dist/icons/element.js',
  './cdn/*',
];
pkg.exports = exports;
writeFileSync(pkgPath, `${JSON.stringify(pkg, null, 2)}\n`);

console.log(
  `nervure ${pkg.version}: ${Object.keys(exports).length} entries, ${chart.name} ${chart.version}, ${icons.name} ${icons.version}`,
);
