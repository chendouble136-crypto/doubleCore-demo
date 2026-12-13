const agent = {
  name: "project-assistant",
  skills: ["user-query"],
  tools: ["get-weather", "retrieve"],
  promptFile: "../prompts/project-assistant.prompt.js",
};

module.exports = agent;
