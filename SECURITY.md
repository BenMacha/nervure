# Security

## Supported versions

| Version | Fixes |
|---|---|
| Latest minor | yes |
| Older | no, please upgrade |

## Report a problem

Please do not open a public issue. Use [a private report on GitHub](https://github.com/nervurejs/nervure/security/advisories/new), or write to **contact@benmacha.tn** with `[security] nervure` in the subject.

Tell us:

- the version, the browser and the framework;
- the shortest spec or page that shows the problem;
- what someone could do with it.

| Step | Within |
|---|---|
| We confirm we read it | 3 working days |
| We say if we agree, and how serious it is | 7 days |
| A fix is published for a serious problem | 30 days |

We tell you before the fix is published, name you in the release notes if you wish, and ask you to wait until then before talking about it. There is no reward in money.

## What counts

- Data (a name, a category, a label) that becomes HTML or runs as code.
- A CSV export that runs a formula when a spreadsheet opens it.
- A leak between two charts or two pages.
- A published package that differs from its source.

## What does not

- Content that your own code gives to `decorate`, `theme`, `format` or `registerChart`: it is trusted, do not build it from what visitors type.
- A browser slowed down by far too many marks.
- A problem in a development tool that is not part of the package.

## How the package is protected

- No runtime dependency.
- Text goes through `textContent`; the linter refuses `innerHTML`.
- Cells of a CSV that start like a formula get a quote in front.
- The release workflow publishes from a tag, with a provenance statement: `npm audit signatures` checks it.
- With a content security policy, nervure needs `style-src 'unsafe-inline'` for the size of its elements, and nothing else. A map loaded by `loadMap` needs its host in `connect-src`.
