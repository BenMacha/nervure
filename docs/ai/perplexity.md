---
title: nervure with Perplexity
description: Use nervure with Perplexity, by a local MCP connector or by its text files.
---

# nervure with Perplexity

## On a Mac

The Perplexity application for macOS runs local MCP servers. In its settings, under connectors, add one with this command:

```bash
npx -y nervure
```

## Everywhere

Add `https://nervure.benmacha.tn` as a source of a Space, or ask about [llms-full.txt](/llms-full.txt).

## What it gives

| Tool | Answers |
|---|---|
| `find_chart` | which chart suits a need |
| `get_chart` | every field of a type, with an example |
| `get_framework` | the code for React, Vue, Svelte, Angular, Symfony, Laravel or HTML |
| `get_guide` | a page of the guide |
| `get_options` | options, animation, export, methods |
| `find_map` | the file of a country, in English, French or Arabic |
| `check_spec` | unknown types and fields, before you draw |

The server is a file of the npm package. It runs on your computer, reads only its own data, and calls no network.

