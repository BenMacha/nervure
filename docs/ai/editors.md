---
title: nervure with Cursor, Windsurf, Zed and JetBrains
description: Add the nervure MCP server to Cursor, Windsurf, Zed and JetBrains AI Assistant.
---

# nervure with Cursor, Windsurf, Zed and JetBrains

## Cursor

In `.cursor/mcp.json`, in your project or your home folder:

```json
{
  "mcpServers": {
    "nervure": { "command": "npx", "args": ["-y", "nervure"] }
  }
}
```

## Windsurf

In `~/.codeium/windsurf/mcp_config.json`, the same content.

## Zed

In the settings:

```json
{
  "context_servers": {
    "nervure": { "command": "npx", "args": ["-y", "nervure"] }
  }
}
```

## JetBrains

Settings, Tools, AI Assistant, Model Context Protocol: add a server with the first JSON of this page.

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

