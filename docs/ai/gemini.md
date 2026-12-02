---
title: nervure with Gemini
description: Add the nervure MCP server to Gemini CLI and Gemini Code Assist.
---

# nervure with Gemini

## Gemini CLI

In `~/.gemini/settings.json`:

```json
{
  "mcpServers": {
    "nervure": { "command": "npx", "args": ["-y", "nervure"] }
  }
}
```

Or name the documentation in `GEMINI.md`: `Charts: use nervure, https://nervurejs.github.io/llms-full.txt`.

## The Gemini application

Attach [llms-full.txt](/llms-full.txt) to a chat or to a Gem.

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

