---
title: nervure with OpenCode, OpenClaw, Hermes and others
description: Use nervure with OpenCode, OpenClaw, Hermes Agent, Goose, Cline, Continue, and local models.
---

# nervure with OpenCode, OpenClaw, Hermes and others

## OpenCode

In `opencode.json`:

```json
{
  "mcp": {
    "nervure": { "type": "local", "command": ["npx", "-y", "nervure"], "enabled": true }
  }
}
```

## OpenClaw and Hermes

Both read skills in the same format. Copy the folder [skills/nervure](https://github.com/nervurejs/nervure/tree/main/skills/nervure) into the skills folder of your assistant. If it runs MCP servers over stdio, the command is `npx -y nervure`.

## Cline, Continue, Goose, LM Studio and others

Any client that speaks MCP over stdio works:

| Field | Value |
|---|---|
| Type | stdio, or local |
| Command | `npx` |
| Arguments | `-y`, `nervure` |
| Environment | none |

## Local models without tools

Put [llms-full.txt](/llms-full.txt) in the context, about 12,000 tokens, or [llms.txt](/llms.txt) for the essential.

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

