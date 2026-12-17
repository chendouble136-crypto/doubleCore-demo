function toBriefUser(user) {
  return {
    ...user,
    sex: user.sex === 1 ? "男" : "女",
    status: user.status === 1 ? "启用" : "禁用",
  };
}

async function query(args, app) {
  const { username } = args;
  if (!username || typeof username !== "string") {
    throw new Error(`username 不能为空;`);
  }
  const user = await app.services.user.getList({ username });
  if (!user || user?.length === 0) {
    throw new Error(`用户不存在: ${username};`);
  }
  return toBriefUser(user?.[0]);
}
async function create(args, app) {
  const { username, nickname, desc, sex } = args;
  if (!username || typeof username !== "string") {
    throw new Error(`username 不能为空;`);
  }
  if (!nickname || typeof nickname !== "string") {
    throw new Error(`nickname 不能为空;`);
  }
  if (!sex || typeof sex !== "number") {
    throw new Error(`sex 不能为空;`);
  }

  try {
    return app.services.user.create({ username, nickname, desc, sex });
  } catch (error) {
    throw new Error(`创建用户失败: ${error.message}`);
  }
}
module.exports = (app) => ({
  name: "user-query",
  description:
    "支持对人员进行query、create、update、delete操作：" +
    "query: 传入username 查询人员信息，返回 UserService 真实人员真实信息" +
    "create: 支持填入username, nickname, desc, sex添加用户，返回用户ID",
  inputSchema: {
    type: "object",
    properties: {
      actionType: {
        type: "string",
        enum: ["query", "create"],
        default: "query",
      },
      args: {
        type: "object",
        properties: {
          username: { type: "string" },
          nickname: { type: "string" },
          desc: { type: "string" },
          sex: { type: "number" },
        },
      },
    },
    required: ["username"],
  },
  async execute({ actionType, args }) {
    switch (actionType) {
      case "query":
        return query(args, app);
      case "create":
        return create(args, app);
    }
  },
});