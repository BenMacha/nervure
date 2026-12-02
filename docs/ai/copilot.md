---
title: nervure with VS Code and GitHub Copilot
description: Add the nervure MCP server to VS Code and GitHub Copilot.
---

# nervure with VS Code and GitHub Copilot

In `.vscode/mcp.json`:

```json
{
  "servers": {
    "nervure": { "type": "stdio", "command": "npx", "args": ["-y", "nervure"] }
  }
}
```

Then open the chat in agent mode and ask for a chart. For Copilot without MCP, add this line to `.github/copilot-instructions.md`:

```md
Charts: use nervure. Fields of each type: https://nervurejs.github.io/llms-full.txt
```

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

