import pluginVue from 'eslint-plugin-vue';
import tseslint from 'typescript-eslint';
import eslintConfigPrettier from 'eslint-config-prettier';

export default tseslint.config(
  {
    ignores: [
      '**/dist/**',
      'node_modules/**',
      'coverage/**',
      'playwright-report/**',
      'test-results/**',
    ],
  },
  tseslint.configs.recommended,
  ...pluginVue.configs['flat/recommended'],
  {
    files: ['**/*.vue'],
    languageOptions: {
      parserOptions: { parser: tseslint.parser },
    },
  },
  {
    // Only the shell's per-question panel (src/components/QuestionPanel.vue) renders
    // trusted, locally-bundled question content via v-html: markdown prose, KaTeX math,
    // and explanation HTML. That's its core job, so v-html is legitimate there (the
    // content is source data we control, not user input) - the case the rule's XSS
    // concern is about. Narrow to the panel so future .vue components don't silently
    // inherit the allowance.
    files: ['src/components/QuestionPanel.vue'],
    rules: { 'vue/no-v-html': 'off' },
  },
  eslintConfigPrettier,
);
