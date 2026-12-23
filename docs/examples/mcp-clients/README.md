# Evocara MCP Client Configuration Guide

This directory contains reference configuration templates for connecting popular AI coding assistants and agent environments to **Evocara** via the Model Context Protocol (MCP) over STDIO.

---

## 1. Prerequisites

- **Node.js:** Node.js >= 18.0.0 (LTS v20 or v24 recommended).
- **Architecture:** Works across Linux, macOS, and Windows.
- **Package:** Run directly via `npx evocara@1.0.0 mcp ...` or link locally from a cloned repository.

---

## 2. Supported Modes and Profiles

Evocara's MCP server can be started with the following command-line flags and environment variables:

| Flag / Option | Allowed Values | Default | Description |
|---|---|:---:|---|
| `--profile` | `curated`, `full` | `curated` | **`curated`** advertises the 8 essential local memory tools to preserve LLM token context.<br>**`full`** advertises all 88 canonical tools (including DAG, consensus, policy ledger, etc.). |
| `--prefix` | `openmemory`, `evocara`, `dual` | `openmemory` | Tool naming convention advertised in `tools/list`. In `dual` mode, tools are advertised with both prefixes. |
| `OPENMEMORY_STORAGE_BACKEND` | `json`, `sqlite` | `json` | Storage persistence engine. `json` is default local-first store. `sqlite` activates native `node:sqlite` WAL mode. |

> [!IMPORTANT]
> **Runtime Profile Authorization (GAP-SEC-01 Enforcement):**
> Unlike legacy versions, Evocara strictly validates authorization at call-time. When running with `--profile=curated`, client requests are confined to the 8 announced curated memory tools (`status`, `query_knowledge`, `record_knowledge`, `get_adr`, `save_adr`, `get_handoff`, `update_handoff`, and `analyze_knowledge_tms`). Any attempt to invoke unannounced tools outside the active profile is rejected fail-closed with an authorization error. If extended capabilities are required, explicitly configure `--profile=full`.

---

## 3. Client Installation Guides

### A. Claude Desktop
**Target Config File:**
- **Windows:** `%APPDATA%\Claude\claude_desktop_config.json`
- **macOS:** `~/Library/Application Support/Claude/claude_desktop_config.json`
- **Linux:** `~/.config/Claude/claude_desktop_config.json`

**Template:** [`claude_desktop_config.json`](./claude_desktop_config.json)
```json
{
  "mcpServers": {
    "evocara": {
      "command": "npx",
      "args": ["-y", "evocara@1.0.0", "mcp", "--profile=curated", "--prefix=openmemory"],
      "env": {
        "OPENMEMORY_STORAGE_BACKEND": "json"
      }
    }
  }
}
```

---

### B. Cursor
**Target Config File:**
- **Project Specific:** `.cursor/mcp.json` in the workspace root.
- **Global Settings:** Open Cursor Settings $\rightarrow$ Features $\rightarrow$ MCP $\rightarrow$ Add New MCP Server.

**Template:** [`cursor_mcp.json`](./cursor_mcp.json)
```json
{
  "mcpServers": {
    "evocara": {
      "command": "npx",
      "args": ["-y", "evocara@1.0.0", "mcp", "--profile=curated", "--prefix=openmemory"],
      "env": {
        "OPENMEMORY_STORAGE_BACKEND": "json"
      }
    }
  }
}
```

---

### C. Cline (VS Code Extension)
**Target Config File:**
- Configure via the Cline extension panel: Settings $\rightarrow$ MCP Servers $\rightarrow$ Edit Configuration.
- Stored internally in `cline_mcp_settings.json` under VS Code's global storage.

**Template:** [`cline_mcp_settings.json`](./cline_mcp_settings.json)
```json
{
  "mcpServers": {
    "evocara": {
      "command": "npx",
      "args": ["-y", "evocara@1.0.0", "mcp", "--profile=curated", "--prefix=openmemory"],
      "env": {
        "OPENMEMORY_STORAGE_BACKEND": "json"
      },
      "disabled": false,
      "autoApprove": [
        "openmemory_status",
        "openmemory_query_knowledge",
        "openmemory_get_adr",
        "openmemory_get_handoff"
      ]
    }
  }
}
```

---

### D. OpenCode
**Target Config File:**
- Project-level configuration: `.opencode/mcp.json` or referenced in `opencode.json`.

**Template:** [`opencode.json`](./opencode.json)
```json
{
  "mcpServers": {
    "evocara": {
      "command": "npx",
      "args": ["-y", "evocara@1.0.0", "mcp", "--profile=curated", "--prefix=openmemory"],
      "env": {
        "OPENMEMORY_STORAGE_BACKEND": "json"
      }
    }
  }
}
```

---

## 4. Local Development / From Source

If developing Evocara from source or running against an unreleased candidate, replace `"command": "npx"` with `node` pointing to your local `dist/cli.js`:

```json
{
  "mcpServers": {
    "evocara": {
      "command": "node",
      "args": ["/absolute/path/to/Evocara/dist/cli.js", "mcp", "--profile=curated", "--prefix=openmemory"],
      "env": {
        "OPENMEMORY_STORAGE_BACKEND": "json"
      }
    }
  }
}
```

---

## 5. Security and Privacy Guarantees

1. **Local-First:** All memory files are persisted strictly inside the `.openmemory/` directory of the active project root.
2. **Zero Telemetry Leaks:** No telemetry, API keys, credentials, or prompt tokens are transmitted to external servers.
3. **Fail-Closed Project Isolation:** Cross-project data access is rejected fail-closed to prevent memory poisoning across unrelated workspaces.

