// the code check's rules: a line does one thing, fits a screen, and a step stays short
const globals = require(process.env.AVLINT + '/node_modules/globals');
module.exports = [
  {
    files: ['**/*.js'],
    languageOptions: { ecmaVersion: 2022, sourceType: 'script', globals: { ...globals.browser, Mp4Muxer: 'readonly' } },
    linterOptions: { reportUnusedDisableDirectives: 'error' },
    rules: {
      'max-len': ['error', { code: 140, ignoreStrings: true, ignoreTemplateLiterals: true }],
      'max-statements-per-line': ['error', { max: 1 }],
      'max-lines-per-function': ['error', { max: 80, skipBlankLines: true, skipComments: true, IIFEs: false }],
      'no-unused-vars': 'error',
      'no-undef': 'error',
      'no-redeclare': 'error',
      'no-use-before-define': ['error', { functions: false, classes: true, variables: false }],
      eqeqeq: ['error', 'always', { null: 'ignore' }], // == null asks for "missing or null" in one go, on purpose
      'no-var': 'error',
      'prefer-const': 'error',
    },
  },
];
