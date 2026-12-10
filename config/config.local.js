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

        apiUrl: "https://api.x.ai/v1/responses",
      },
    },
    runtime: {
      maxIterations: 5,
    },
    store: {
      trace: "./data/trace",
      memory: {
        path: "./data/memory",
        maxTurns: 20,
      },
    },
    agent: {
      threadEnabled: true,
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
