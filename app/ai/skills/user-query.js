function toBriefUser(user) {
  return {
    ...user,
    sex: user.sex === 1 ? "男" : "女",
    status: user.status === 1 ? "启用" : "禁用",
  };
}
module.exports = (app) => ({
  name: "user-query",
  description: "按 username 查询人员信息，返回 UserService 真实人员真实信息",
  inputSchema: {
    type: "object",
    properties: {
      username: { type: "string" },
    },
    required: ["username"],
  },
  async execute(input) {
    const { username } = input;
    if (!username || typeof username !== "string") {
      return {
        success: false,
        message: `username 不能为空`,
      };
      // throw new Error("username 不能为空");
    }

    const user = await app.services.user.getList({ username });
    if (!user || user?.length === 0) {
      return {
        success: false,
        message: `用户不存在: ${username}`,
      };
      // throw new Error(`用户不存在: ${username}`);
    }

    return toBriefUser(user?.[0]);
  },
});
