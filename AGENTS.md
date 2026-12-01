# For AI agents

Read this before you change anything. People: see [CONTRIBUTING](CONTRIBUTING.md).

## Commands

```bash
npm ci
npm run check     # lint, types, build, tests, size: all must pass
npm run format
npx vitest run test/samples.test.ts -t "sankey"
```

## Do

- Work from `dev`, on a branch by theme, and open the pull request against `dev`.
- Name yourself in the pull request: agent and model.
- Read a chart close to yours before you write one. `src/charts/basic/gauge.ts` is the shortest.
- Use `svgEl`, `text`, `tips`, `grow`, `trace`, `appear` and `categoryFrame`: do not write them again.
- Run the tests, then look at the chart at 640, 300 and 90 px wide.

## Do not

- Add a runtime dependency, `any`, `innerHTML`, or a rule exception.
- Copy code, examples or text from another chart library.
- Change a spec field without a line in `CHANGELOG.md`.
- Put the name, the data or the colours of a company in the code, the samples or the documentation.
- Rename Palestine in a map file, or split it.
- Write that something was tested when it was not.
