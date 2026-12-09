# @agenticuix/mcp

An [MCP](https://modelcontextprotocol.io) server for the Windesign design
system. Add it to your AI coding tool and it can find the right Windesign
component, read its props and a working example, and follow the rules that
keep generated code on the system (semantic colours only, no arbitrary values,
the system's focus styles).

It runs locally through `npx` and needs nothing else: the component data ships
inside the package, matching `@agenticuix/react` 0.1.

## Add it to your tool

**Claude Code**

```sh
claude mcp add windesign -- npx -y @agenticuix/mcp
```

**Cursor** (`.cursor/mcp.json`), **Windsurf** and **Claude Desktop**

```json
{
  "mcpServers": {
    "windesign": { "command": "npx", "args": ["-y", "@agenticuix/mcp"] }
  }
}
```

**VS Code** (`.vscode/mcp.json`)

```json
{
  "servers": {
    "windesign": { "type": "stdio", "command": "npx", "args": ["-y", "@agenticuix/mcp"] }
  }
}
```

Then ask for UI as usual, for example *"Add a settings page with a profile form
and a theme switch, using Windesign."*

## What it offers

| Tool | What it returns |
| --- | --- |
| `search_components` | Components matching what you describe ("rolling number", "date range") |
| `get_component` | One component: import, props with types, a working example, how to add it |
| `list_components` | Every component, or one group (Forms, Overlays, Charts…) |
| `get_tokens` | The allowed utility classes: colours, text styles, radius, shadows… |
| `get_rules` | The rules for writing UI with the system |
| `get_setup_questions` | The first-install setup questions to ask the person before building: corner radius (sharp, squircle or soft squircle, with examples), brand colour or brand book, logo, fonts, light and dark, and whether to connect the MCP server or set up the agent locally. Each can be answered now or later. |
| `get_setup` | Setup steps for Vite or Next.js, with the package or the CLI (starts with the setup questions) |

**Agentic DS Pro.** Components marked PRO install with a licence, and the agentic
setup is Pro: `start_project` (intake and the design team), `get_motion_rules`,
`get_design_principles` and `get_review_checklist` come from the licence server
once a licence is active. The licence is shared with the CLI
(`npx agenticuix login <key>`).

| Tool | What it does |
| --- | --- |
| `activate_license` | Activates a Agentic DS Pro key on this computer |
| `license_status` | Whether this computer has a valid licence |
| `deactivate_license` | Frees this computer's seat |

Resources: `windesign://rules` and `windesign://tokens`. Prompt:
`build_with_windesign`.

## Try it

```sh
npx @modelcontextprotocol/inspector npx -y @agenticuix/mcp
```

MIT licence. Docs and every component live: https://galactic-deepskyblue-toad-85.hostingersite.com
