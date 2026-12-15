const agent = {
  name: "web-assistant",
  skills: [],
  tools: ["search_web", "fetch_page"],
  promptFile: "../prompts/web-assistant.prompt.js",
};

module.exports = agent;
