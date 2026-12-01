# Contributing

Bug reports and small pull requests are welcome. For a new chart type or a change to the spec, open an issue first.

1. `npm install`, then `npm run dev` to see every chart.
2. Add a test in `test/` for what you change, and a chart to `demo/demo.ts` if it can be seen.
3. `npm test` and `npm run build` must pass.

Rules:

- No runtime dependency.
- Text from data goes through `textContent`, never `innerHTML`.
- Check the result at 300 px wide and in a dark theme.
- Write your own code. Do not copy code or examples from another chart library.

By contributing you agree that your work is released under the MIT license.
