---
title: nervure for AI assistants
description: Draw charts with Claude, ChatGPT, Perplexity, Cursor, Copilot, Gemini, OpenCode and others. A free MCP server, a skill and a Claude plugin for nervure.
---

# nervure for AI assistants

Ask for a chart, get code that runs. Three ways, from the most complete to the simplest:

| | What it is | Where |
|---|---|---|
| **Plugin** | the skill and the MCP server together | [Claude Code](/ai/claude) |
| **MCP server** | every field, guide and map, asked when needed: `npx -y nervure` | any assistant that speaks MCP |
| **Skill** | one file of instructions, [SKILL.md](https://github.com/nervurejs/nervure/blob/main/skills/nervure/SKILL.md) | any assistant that reads skills or rules |
| **Text** | [llms.txt](/llms.txt) and [llms-full.txt](/llms-full.txt) | any chat: paste the address |

## Your assistant

- [Claude](/ai/claude): Claude Code, Claude Desktop, claude.ai
- [ChatGPT and Codex](/ai/chatgpt)
- [Perplexity](/ai/perplexity)
- [Cursor, Windsurf, Zed, JetBrains](/ai/editors)
- [VS Code and GitHub Copilot](/ai/copilot)
- [Gemini](/ai/gemini)
- [OpenCode, OpenClaw, Hermes and others](/ai/open)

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

## Try

> Draw the sales of this CSV by month with nervure, and a map of Tunisia by governorate. React, dark mode, export menu.

