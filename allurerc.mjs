import { defineConfig } from 'allure';

export default defineConfig({
  name: 'Practice Software Testing (Toolshop) E2E Test Report',
  output: './allure-report',
  historyPath: './allure-history/history.jsonl',
  historyLimit: 20,
});
