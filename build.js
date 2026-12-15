const doublecore = require("@double2chen/double-core");
doublecore.frontendBuild({
  env: process.env.__ENV || "locale",
  proxy: {
    target: "http://localhost:3002",
  },
});
