const agent = {
  name: "project-assistant",
  skills: ["user-query"],
  tools: ["get-weather"],
  promptFile: "../prompts/project-assistant.prompt.js",
};

module.exports = agent;
