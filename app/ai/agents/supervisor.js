const agent = {
  name: "supervisor",
  skills: [],
  tools: ["delegate"],
  workers: [
    {
      name: "project-assistant",
      description:
        "支持创建人员、查询人员信息、内部文档、实验室说明、项目 homePage 契约、陈双简历；凡非幂等类型操作必须先 delegate",
    },
    {
      name: "web-assistant",
      description: "公开网页",
    },
  ],
  promptFile: "../prompts/supervisor.prompt.js",
};

module.exports = agent;
