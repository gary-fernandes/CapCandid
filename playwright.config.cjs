const {defineConfig} = require("@playwright/test");
const baseURL = "http://127.0.0.1:3196";

module.exports = defineConfig({
  testDir: "./spec/browser",
  timeout: 60000,
  use: {baseURL, timezoneId: "Europe/Paris"},
  webServer: {
    command: "bundle exec rails server -e test -b 127.0.0.1 -p 3196",
    env: {RAILS_ENV: "test"},
    url: baseURL + "/up",
    timeout: 180000
  }
});
