# n8n Node Reference

## Trigger Nodes

| Node Type | `type` Value | `typeVersion` | Use Case |
|-----------|-------------|---------------|----------|
| Manual Trigger | `n8n-nodes-base.manualTrigger` | 1 | Testing/debugging |
| Webhook | `n8n-nodes-base.webhook` | 2 | Receive HTTP requests |
| Schedule Trigger | `n8n-nodes-base.scheduleTrigger` | 1.2 | Cron/interval execution |
| Chat Trigger | `@n8n/n8n-nodes-langchain.chatTrigger` | 1 | AI chat interfaces |
| Form Trigger | `n8n-nodes-base.formTrigger` | 2.2 | Form submissions |
| Email Trigger (IMAP) | `n8n-nodes-base.imapEmail` | 2 | Incoming emails |
| Error Trigger | `n8n-nodes-base.errorTrigger` | 1 | Workflow error handling |

## Core Nodes

| Node Type | `type` Value | `typeVersion` | Use Case |
|-----------|-------------|---------------|----------|
| HTTP Request | `n8n-nodes-base.httpRequest` | 4.2 | API calls |
| Code | `n8n-nodes-base.code` | 2 | Custom JavaScript/Python |
| Set | `n8n-nodes-base.set` | 3.4 | Set/modify field values |
| IF | `n8n-nodes-base.if` | 2.2 | Conditional branching |
| Switch | `n8n-nodes-base.switch` | 3.2 | Multi-path routing |
| Merge | `n8n-nodes-base.merge` | 3 | Combine data streams |
| Split In Batches | `n8n-nodes-base.splitInBatches` | 3 | Loop over items |
| No Operation | `n8n-nodes-base.noOp` | 1 | Placeholder/pass-through |
| Wait | `n8n-nodes-base.wait` | 1.1 | Pause execution |
| Function | `n8n-nodes-base.function` | 1 | Legacy custom code (use Code instead) |

## Data Nodes

| Node Type | `type` Value | `typeVersion` | Use Case |
|-----------|-------------|---------------|----------|
| Spreadsheet File | `n8n-nodes-base.spreadsheetFile` | 2 | Read/write CSV/Excel |
| Read/Write File | `n8n-nodes-base.readWriteFile` | 1 | Local file operations |
| Crypto | `n8n-nodes-base.crypto` | 1 | Hash/encrypt data |
| Date & Time | `n8n-nodes-base.dateTime` | 2 | Date manipulation |
| XML | `n8n-nodes-base.xml` | 1.1 | XML parse/generate |
| HTML | `n8n-nodes-base.html` | 1.2 | HTML extraction |
| Markdown | `n8n-nodes-base.markdown` | 1 | Markdown conversion |
| Aggregate | `n8n-nodes-base.aggregate` | 1 | Aggregate items |
| Sort | `n8n-nodes-base.sort` | 1 | Sort items |
| Limit | `n8n-nodes-base.limit` | 1 | Limit item count |
| Remove Duplicates | `n8n-nodes-base.removeDuplicates` | 1 | Deduplicate items |
| Compare Datasets | `n8n-nodes-base.compareDatasets` | 1 | Diff two datasets |

## Integration Nodes (Common)

| Node Type | `type` Value | `typeVersion` |
|-----------|-------------|---------------|
| Slack | `n8n-nodes-base.slack` | 2.2 |
| Gmail | `n8n-nodes-base.gmail` | 2.1 |
| Google Sheets | `n8n-nodes-base.googleSheets` | 4.5 |
| Postgres | `n8n-nodes-base.postgres` | 2.5 |
| MySQL | `n8n-nodes-base.mySql` | 2.4 |
| MongoDB | `n8n-nodes-base.mongoDb` | 1.1 |
| Redis | `n8n-nodes-base.redis` | 1 |
| Airtable | `n8n-nodes-base.airtable` | 2.1 |
| Notion | `n8n-nodes-base.notion` | 2.2 |
| Discord | `n8n-nodes-base.discord` | 2 |
| Telegram | `n8n-nodes-base.telegram` | 1.2 |
| GitHub | `n8n-nodes-base.github` | 1 |
| Jira | `n8n-nodes-base.jira` | 1 |
| OpenAI | `@n8n/n8n-nodes-langchain.openAi` | 1.8 |

## AI / LangChain Nodes

| Node Type | `type` Value | `typeVersion` |
|-----------|-------------|---------------|
| AI Agent | `@n8n/n8n-nodes-langchain.agent` | 1.7 |
| Basic LLM Chain | `@n8n/n8n-nodes-langchain.chainLlm` | 1.7 |
| OpenAI Chat Model | `@n8n/n8n-nodes-langchain.lmChatOpenAi` | 1.2 |
| Ollama Chat Model | `@n8n/n8n-nodes-langchain.lmChatOllama` | 1 |
| Vector Store (Qdrant) | `@n8n/n8n-nodes-langchain.vectorStoreQdrant` | 1 |
| Text Splitter | `@n8n/n8n-nodes-langchain.textSplitterRecursiveCharacterTextSplitter` | 1 |
| Embeddings OpenAI | `@n8n/n8n-nodes-langchain.embeddingsOpenAi` | 1.1 |
| Memory Buffer Window | `@n8n/n8n-nodes-langchain.memoryBufferWindow` | 1.3 |
| Tool HTTP Request | `@n8n/n8n-nodes-langchain.toolHttpRequest` | 1.1 |
| Tool Code | `@n8n/n8n-nodes-langchain.toolCode` | 1.1 |

## Node Parameter Examples

### HTTP Request

```json
{
  "parameters": {
    "method": "GET",
    "url": "https://api.example.com/data",
    "authentication": "predefinedCredentialType",
    "nodeCredentialType": "httpHeaderAuth",
    "sendHeaders": true,
    "headerParameters": {
      "parameters": [
        { "name": "Accept", "value": "application/json" }
      ]
    },
    "options": {
      "response": { "response": { "responseFormat": "json" } }
    }
  }
}
```

### Code Node (JavaScript)

```json
{
  "parameters": {
    "jsCode": "const items = $input.all();\nreturn items.map(item => ({\n  json: {\n    ...item.json,\n    processed: true\n  }\n}));"
  }
}
```

### IF Node

```json
{
  "parameters": {
    "conditions": {
      "options": { "caseSensitive": true, "leftValue": "" },
      "conditions": [
        {
          "id": "uuid-here",
          "leftValue": "={{ $json.status }}",
          "rightValue": "active",
          "operator": { "type": "string", "operation": "equals" }
        }
      ],
      "combinator": "and"
    }
  }
}
```

### Schedule Trigger

```json
{
  "parameters": {
    "rule": {
      "interval": [
        { "field": "hours", "hoursInterval": 1 }
      ]
    }
  }
}
```

### Webhook

```json
{
  "parameters": {
    "path": "my-webhook-path",
    "httpMethod": "POST",
    "responseMode": "lastNode",
    "options": {}
  }
}
```

### Set Node

```json
{
  "parameters": {
    "mode": "manual",
    "duplicateItem": false,
    "assignments": {
      "assignments": [
        {
          "id": "uuid-here",
          "name": "outputField",
          "value": "={{ $json.inputField }}",
          "type": "string"
        }
      ]
    },
    "options": {}
  }
}
```

## Workflow Templates

### Minimal Testable Workflow

```json
{
  "name": "Test Workflow",
  "nodes": [
    {
      "parameters": {},
      "id": "00000000-0000-0000-0000-000000000001",
      "name": "Manual Trigger",
      "type": "n8n-nodes-base.manualTrigger",
      "typeVersion": 1,
      "position": [250, 300]
    }
  ],
  "connections": {},
  "active": false,
  "settings": { "executionOrder": "v1" },
  "pinData": {}
}
```

### Webhook → Process → Respond

```json
{
  "name": "Webhook Handler",
  "nodes": [
    {
      "parameters": {
        "path": "my-endpoint",
        "httpMethod": "POST",
        "responseMode": "responseNode",
        "options": {}
      },
      "id": "00000000-0000-0000-0000-000000000001",
      "name": "Webhook",
      "type": "n8n-nodes-base.webhook",
      "typeVersion": 2,
      "position": [250, 300],
      "webhookId": "00000000-0000-0000-0000-000000000099"
    },
    {
      "parameters": {
        "jsCode": "const items = $input.all();\nreturn items.map(item => ({\n  json: { received: true, data: item.json }\n}));"
      },
      "id": "00000000-0000-0000-0000-000000000002",
      "name": "Process Data",
      "type": "n8n-nodes-base.code",
      "typeVersion": 2,
      "position": [480, 300]
    },
    {
      "parameters": {
        "respondWith": "json",
        "responseBody": "={{ JSON.stringify($json) }}",
        "options": {}
      },
      "id": "00000000-0000-0000-0000-000000000003",
      "name": "Respond to Webhook",
      "type": "n8n-nodes-base.respondToWebhook",
      "typeVersion": 1.1,
      "position": [710, 300]
    }
  ],
  "connections": {
    "Webhook": {
      "main": [[{ "node": "Process Data", "type": "main", "index": 0 }]]
    },
    "Process Data": {
      "main": [[{ "node": "Respond to Webhook", "type": "main", "index": 0 }]]
    }
  },
  "active": false,
  "settings": { "executionOrder": "v1" },
  "pinData": {}
}
```
