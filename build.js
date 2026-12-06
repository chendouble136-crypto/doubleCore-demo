const doublecore = require('doublecore');
doublecore.frontendBuild({
  env: process.env.__ENV || 'locale',
  proxy: {
    target: 'http://localhost:3002',
  }
});