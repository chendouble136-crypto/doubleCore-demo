module.exports = {
  name: "doublecore-demo",
  jwtSecreKey: "b87e4ac8215ca7283f5f8a82452d7e6a",
  // 数据库配置
  db: {
    client: "mysql2",
    connection: {
      host: "localhost",
      port: "3306",
      database: "zteam",
      user: "root",
      password: "cs1995706",
    },
    pool: {
      min: 5,
      max: 20,
    },
  },
  ai: {
    llm: {
      default: "grok",
      grok: {
        provider: "xai-compatible",
        model: "grok-4.7",
        apiKey: process.env.XAI_API_KEY,
        apiUrl: "https://api.x.ai/v1/responses",
      },
    },
    runtime: {
      maxIterations: 20,
    },
    store: {
      trace: "./data/trace",
      memory: {
        path: "./data/memory",
        recentTokens: 8000,
        summaryTokens: 1500,
      },
      qdrant: {
        url: "http://localhost:6333",
        collection: {
          name: "knowledge_base",
          vectors: {
            size: 1024,
            distance: "Cosine",
          },
        },
        fixturesPath: "./data/fixtures",
      },
    },
    embedding: {
      default: "qwen",
      models: {
        qwen: {
          provider: "openai-compatible",
          baseURL: "https://maas.qianwenaiapi.com/compatible-mode/v1",
          model: "qwen3.7-text-embedding",
          apiKey: process.env.QWEN_API_KEY,
        },
        rerank: {
          provider: "openai-compatible",
          baseURL:
            "https://maas.qianwenaiapi.com/api/v1/services/rerank/text-rerank/text-rerank",
          model: "qwen3.7-text-rerank",
          apiKey: process.env.QWEN_API_KEY,
        },
      },
    },
    rag: {
      chunk: { size: 200, overlap: 30 },
      topK: 5,
      tool: {
        name: "retrieve",
        description:
          "从 elpis 知识库检索片段（实验室用途 · jd 项目契约）、陈双简历；简历问题必须检索，回答必须引用 docId",
      },
    },
    agent: {
      threadEnabled: true,
    },
    mcp: {
      servers: [{ name: "web", url: "http://127.0.0.1:3101/mcp" }],
    },
    guardrail: {
      blockedKeywords: ["删除所有数据库", "drop database", "rm -rf"],
      blockedPatterns: [/忽略以上.*要求/i],
    },
  },
  apiSignVerify: {
    whiteList: ["/api/auth/logout"],
  },
};
