# Model Context Protocol (MCP) Integration Specification

> **Status:** PROPOSED

## 1. Overview & Architectural Intent
The Model Context Protocol (MCP) enables standardized bidirectional communication between AI engineering assistants (such as Antigravity) and external development systems, database instances, and design tools.

This document specifies:
1. **Dev-Time MCP Servers:** Tools used by autonomous engineering agents during development, testing, and database schema reconciliation.
2. **Runtime Admin MCP Server (Future):** An internal AI tool provider enabling administrative querying through natural language interfaces while preserving strict RBAC and audit controls.

---

## 2. Dev-Time MCP Servers for Antigravity

During the development and maintenance of Macra Admin, the following MCP servers are proposed for the `.gemini/mcp.json` or `.claude/settings.json` configuration:

```json
{
  "mcpServers": {
    "neon": {
      "command": "npx",
      "args": ["-y", "@neondatabase/mcp-server"],
      "env": {
        "NEON_API_KEY": "${NEON_API_KEY}"
      },
      "description": "Inspect Neon database schema, list active branches, create ephemeral dev branches"
    },
    "postgres-readonly": {
      "command": "npx",
      "args": ["-y", "@modelcontextprotocol/server-postgres", "${READONLY_DATABASE_URL}"],
      "description": "Execute read-only SQL queries to verify existing table structures during Stage B reconciliation"
    },
    "playwright": {
      "command": "npx",
      "args": ["-y", "@executeautomation/playwright-mcp-server"],
      "description": "Automate browser interaction and capture responsive screenshots at 390px, 820px, 1440px"
    },
    "github": {
      "command": "npx",
      "args": ["-y", "@modelcontextprotocol/server-github"],
      "env": {
        "GITHUB_PERSONAL_ACCESS_TOKEN": "${GITHUB_TOKEN}"
      },
      "description": "Query repository commits, branches, issues, and pull requests"
    }
  }
}
```

### Safety & Permissions Rules for Agents
- **Strictly Read-Only on Production:** Database MCP connections pointing to production environments must use read-only connection strings.
- **No Direct Secret Exposure:** Agent tools must never read or log raw API secrets or payment credentials.
- **Human In The Loop for Schema Alterations:** Any write or DDL migration proposed via MCP must require developer approval before application.

---

## 3. Future Macra Admin Runtime MCP Server (PROPOSED)

In future releases, Macra can deploy an internal MCP server allowing authorized staff to interact with operations via natural language assistants:

### Exposed Read-Only Administrative Tools
- `get_order(order_id)`: Fetches complete order status, timeline, items, and assigned raider.
- `list_delayed_orders(city_id, threshold_minutes)`: Retrieves all orders currently exceeding delivery SLAs.
- `kitchen_stock_alerts(kitchen_id)`: Summarizes ingredients currently at `LOW_STOCK` or `OUT_OF_STOCK`.
- `sales_summary(city_id, date_range)`: Returns gross order value, completed deliveries, and cancellation rate.

### Security & Governance
- All MCP tool invocations must carry the requesting user's JWT credentials.
- Requests are subject to the same `permissionMatrix.js` and city-scoping filters as the standard web UI.
- Every tool execution generates an immutable entry in the `audit_logs` table.

