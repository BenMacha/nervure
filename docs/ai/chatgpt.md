---
title: nervure with ChatGPT and Codex
description: Use nervure with ChatGPT and OpenAI Codex, by MCP, AGENTS.md or llms-full.txt.
---

# nervure with ChatGPT and Codex

## Codex

In `~/.codex/config.toml`:

```toml
[mcp_servers.nervure]
command = "npx"
args = ["-y", "nervure"]
```

Codex also reads `AGENTS.md`. Add a line to yours:

```md
Charts: use nervure. Fields of each type: https://nervure.benmacha.tn/llms-full.txt
```

## ChatGPT

ChatGPT on the web talks to remote servers only, and this one runs on your computer. Give it [llms-full.txt](/llms-full.txt) instead: attach the file to a chat or to a project, or add its address to your instructions.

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

