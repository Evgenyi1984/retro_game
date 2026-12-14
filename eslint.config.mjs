import js from '@eslint/js';
import globals from 'globals';

export default [
  js.configs.recommended,

  // Игнорируемые файлы и папки (замена .eslintignore)
  {
    ignores: ['dist/**', 'node_modules/**', 'webpack.config.js', 'babel.config.json'],
  },

  // Общая конфигурация для всех JS-файлов
  {
    files: ['**/*.js'],
    languageOptions: {
      ecmaVersion: 'latest',
      sourceType: 'module',
      globals: {
        ...globals.browser,
        ...globals.node,
        ...globals.jest,
      },
    },
    rules: {
      'no-unused-vars': 'warn',
      'no-console': 'off',
    },
  },
];