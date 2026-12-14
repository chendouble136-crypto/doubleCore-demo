const agent = {
  name: "project-assistant",
  skills: ["user-query"],
  tools: ["retrieve", "search_web", "fetch_page"],
  promptFile: "../prompts/project-assistant.prompt.js",
};

module.exports = agent;
