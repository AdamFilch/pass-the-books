const { defineConfig } = require('eslint/config');
const expoConfig = require('eslint-config-expo/flat');

const trailingImportant = String.raw`/(^|[\s:])(text|font|bg|border|fill|stroke)-\S+!(\s|$)/`;

module.exports = defineConfig([
  expoConfig,
  { ignores: ['dist/*', 'src/components/ui/*'] },
  {
    rules: {
      'no-restricted-syntax': [
        'error',
        ...[`Literal[value=${trailingImportant}]`, `TemplateElement[value.raw=${trailingImportant}]`].map((selector) => ({
          selector,
          message: 'Write the important mark first: `!text-sm`',
        })),
      ],
    },
  },
]);
