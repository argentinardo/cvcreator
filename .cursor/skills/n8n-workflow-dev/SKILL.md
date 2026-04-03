---
name: n8n-workflow-dev
description: Generate and validate n8n workflow JSON files following best practices. Use when creating, editing, debugging, or reviewing n8n workflows, JSON imports/exports, or when the user mentions n8n, workflow automation, or node configuration.
---

# n8n Workflow Development

## Workflow JSON Structure

Every n8n workflow JSON requires these top-level fields:

```json
{
  "name": "Workflow Name",
  "nodes": [],
  "connections": {},
  "active": false,
  "settings": { "executionOrder": "v1" },
  "pinData": {},
  "versionId": "<uuid>"
}
```

### Nodes

Each node requires: `id` (UUID v4), `name` (unique within workflow), `type`, `typeVersion`, `position` ([x, y]).

Optional: `parameters`, `credentials`, `disabled`, `webhookId`.

```json
{
  "id": "uuid-v4-here",
  "name": "My Node",
  "type": "n8n-nodes-base.httpRequest",
  "typeVersion": 4.2,
  "position": [460, 300],
  "parameters": {}
}
```

### Connections

Connections are keyed by **source node name**. Each key maps to an object with output types (`main`, `ai_languageModel`, etc.), each containing an array of arrays (one per output index):

```json
"connections": {
  "Source Node": {
    "main": [
      [
        { "node": "Target Node", "type": "main", "index": 0 }
      ]
    ]
  }
}
```

For nodes with multiple outputs (like IF), use multiple inner arrays:

```json
"IF Node": {
  "main": [
    [{ "node": "True Branch", "type": "main", "index": 0 }],
    [{ "node": "False Branch", "type": "main", "index": 0 }]
  ]
}
```

## Node Naming Conventions

- Use descriptive, action-oriented names: "Fetch User Data", "Filter Active Users"
- Avoid default names like "HTTP Request1", "Code2"
- Keep names unique within the workflow
- Use consistent language (all English or all Spanish, not mixed)

## Layout Guidelines

- Place nodes left-to-right following execution flow
- Standard horizontal spacing: ~200-250px between nodes
- Standard vertical spacing: ~200px for parallel branches
- Trigger nodes start at approximately [250, 300]
- Keep the canvas organized; avoid overlapping nodes

## Credential References

- Use `credentials` field to reference pre-configured credentials
- **Never** embed secrets, API keys, or passwords directly in parameters
- Use placeholder credential IDs that the user will replace after import

```json
"credentials": {
  "httpBasicAuth": {
    "id": "REPLACE_ME",
    "name": "My API Credentials"
  }
}
```

## Data Flow Best Practices

- All inter-node data must be arrays of `{ json: {...} }` objects
- Use the Set node to reshape data between incompatible nodes
- Use the Code node for complex transformations (prefer JavaScript)
- Add error handling with Error Trigger nodes for production workflows
- Use the IF node for conditional routing, Switch for multi-path routing

## Common Patterns

### Pattern: Trigger → Process → Output

Basic linear flow for simple automations.

### Pattern: Trigger → Fetch → Transform → Conditional → Multiple Outputs

Branching logic with IF/Switch nodes.

### Pattern: Trigger → Loop → Aggregate

Use SplitInBatches for iterating over items.

### Pattern: Error Handling

Add an Error Trigger workflow that catches failures and sends notifications.

## Validation Checklist

Before finalizing a workflow JSON:

- [ ] Every node has a unique `id` (UUID v4) and unique `name`
- [ ] All connections reference existing node names exactly (case-sensitive)
- [ ] Trigger node exists (Manual Trigger at minimum for testing)
- [ ] `settings.executionOrder` is set to `"v1"`
- [ ] No hardcoded secrets in parameters
- [ ] Credentials use placeholder IDs with clear names
- [ ] Node positions don't overlap
- [ ] JSON is valid (parseable)

## Security Rules

1. **Never** include real API keys, tokens, or passwords in workflow JSON
2. **Never** include real credential IDs from a live instance
3. Use environment variables via `{{ $env.VAR_NAME }}` for sensitive config
4. Sanitize webhook URLs and paths before sharing

## Expression Syntax

n8n expressions use double curly braces: `{{ }}`. Common patterns:

- Reference previous node output: `{{ $json.fieldName }}`
- Reference specific node: `{{ $('Node Name').item.json.field }}`
- Environment variables: `{{ $env.MY_VAR }}`
- Current timestamp: `{{ $now.toISO() }}`
- Conditional: `{{ $json.status === 'active' ? 'yes' : 'no' }}`

## Reference

For common node types, parameters, and full examples see [reference.md](reference.md).
