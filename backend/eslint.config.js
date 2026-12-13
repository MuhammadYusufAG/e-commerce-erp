import js from '@eslint/js';
import globals from 'globals';
import daStyle from 'eslint-config-dicodingacademy';

export default [
  js.configs.recommended,
  daStyle,
  {
    languageOptions: { globals: globals.node },
    rules: {
      // nama kolom database memakai garis bawah, misalnya user_id
      camelcase: ['error', { properties: 'never', ignoreDestructuring: true }],
      // Express mengenali penanganan error dari empat parameternya
      'no-unused-vars': ['error', { argsIgnorePattern: '^next$' }],
    },
  },
];
