---
description: Stream data to nervure charts from Next.js, Nuxt, SvelteKit, Hono, Bun, Deno or Cloudflare Workers.
---

# Server side

`eventStream` calls your function every `every` milliseconds and sends what it returns. It answers with a Web `Response`, so it runs anywhere that speaks them. It stops when the visitor leaves.

## Next.js

```ts
// app/api/cpu/route.ts
import os from 'node:os';
import { eventStream } from 'nervure/server';

export const dynamic = 'force-dynamic';

export const GET = (request: Request) =>
  eventStream(() => ({
    time: new Date().toLocaleTimeString('en-GB'),
    load: Math.round((os.loadavg()[0] / os.cpus().length) * 100),
  }), { every: 1000, signal: request.signal });
```

In the browser: `events('/api/cpu')`.

## A paid API, with the key kept secret

```ts
export const GET = (request: Request) =>
  eventStream(async (signal) => {
    const r = await fetch('https://api.example.com/quote?symbol=ACME', { headers: { 'X-Api-Key': process.env.QUOTE_KEY! }, signal });
    if (!r.ok) throw new Error(`HTTP ${r.status}`);  // this message is skipped
    return r.json();
  }, { every: 5000, signal: request.signal });
```

Each visitor opens its own stream. With many visitors, read the API once, keep the answer, and send it to all.

## Other servers

::: code-group

```ts [Hono, Bun, Deno, Workers]
app.get('/stream', (c) => eventStream(read, { every: 1000, signal: c.req.raw.signal }));
```

```ts [SvelteKit]
export const GET = ({ request }) => eventStream(read, { every: 1000, signal: request.signal });
```

```ts [Nuxt]
export default defineEventHandler(() => eventStream(read, { every: 1000 }));
```

```ts [Astro]
export const GET = ({ request }) => eventStream(read, { every: 1000, signal: request.signal });
```

:::

PHP, Python, Go or any other language: send `text/event-stream` with one `data: {…}` line of JSON followed by an empty line, and `events()` reads it.
