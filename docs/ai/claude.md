---
title: nervure with Claude
description: Install the nervure plugin, skill and MCP server in Claude Code, Claude Desktop and claude.ai.
---

# nervure with Claude

## Claude Code

The plugin brings the skill and the MCP server:

```bash
/plugin marketplace add nervurejs/nervure
/plugin install nervure@nervure
```

Or the server alone:

```bash
claude mcp add nervure -- npx -y nervure
```

Or the skill alone, for a project:

```bash
mkdir -p .claude/skills/nervure
curl -o .claude/skills/nervure/SKILL.md https://raw.githubusercontent.com/nervurejs/nervure/main/skills/nervure/SKILL.md
```

## Claude Desktop

Settings, Developer, Edit config:

```json
{
  "mcpServers": {
    "nervure": { "command": "npx", "args": ["-y", "nervure"] }
  }
}
```

## claude.ai

Put [SKILL.md](https://raw.githubusercontent.com/nervurejs/nervure/main/skills/nervure/SKILL.md) in a zip file and add it as a skill, or give Claude the address of [llms-full.txt](/llms-full.txt) in a project.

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

