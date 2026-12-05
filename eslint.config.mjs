// @ts-check
import eslint from '@eslint/js';
import angular from 'angular-eslint';
import boundaries from 'eslint-plugin-boundaries';
import simpleImportSort from 'eslint-plugin-simple-import-sort';
import { defineConfig } from 'eslint/config';
import tseslint from 'typescript-eslint';

const noNgModule = {
  selector: "Decorator[expression.callee.name='NgModule']",
  message: 'No NgModules: use standalone components.',
};
const noSubscribe = {
  selector: "CallExpression[callee.property.name='subscribe']",
  message: 'No .subscribe() in feature code: use signals, httpResource or firstValueFrom.',
};

// FSD: a layer imports only the layers below it, other slices only through index.ts.
// Same-layer slices never import each other; imports inside one slice are not checked.
/** @param {string} type */
const layer = (type) => ({ element: { type } });
/** @param {...string} types */
// testing.ts holds a slice's test builders, for specs.
const publicApi = (...types) => ({
  to: { element: { types, fileInternalPath: ['index.ts', 'testing.ts'] } },
});
const shared = { to: layer('shared') };
const layerRules = [
  { from: layer('app'), allow: [publicApi('pages', 'features', 'entities'), shared] },
  { from: layer('pages'), allow: [publicApi('features', 'entities'), shared] },
  { from: layer('features'), allow: [publicApi('entities'), shared] },
  { from: layer('entities'), allow: [shared] },
  { from: layer('shared'), allow: [shared] },
];

export default defineConfig([
  // Helm is vendor code copied by the spartan CLI; we only theme it.
  { ignores: ['src/shared/ui/helm/**'] },
  {
    files: ['**/*.ts'],
    extends: [
      eslint.configs.recommended,
      tseslint.configs.recommended,
      tseslint.configs.stylistic,
      angular.configs.tsRecommended,
    ],
    processor: angular.processInlineTemplates,
    rules: {
      '@angular-eslint/directive-selector': [
        'error',
        { type: 'attribute', prefix: 'app', style: 'camelCase' },
      ],
      '@angular-eslint/component-selector': [
        'error',
        { type: 'element', prefix: 'app', style: 'kebab-case' },
      ],
      'no-console': ['error', { allow: ['error'] }],
      'no-restricted-syntax': ['error', noNgModule],
    },
  },
  {
    files: ['src/{pages,features,entities}/**/*.ts'],
    ignores: ['**/*.spec.ts'],
    rules: { 'no-restricted-syntax': ['error', noNgModule, noSubscribe] },
  },
  {
    files: ['src/**/*.ts'],
    plugins: { boundaries },
    settings: {
      'import/resolver': { typescript: { project: './tsconfig.json' } },
      'boundaries/legacy-templates': false,
      'boundaries/elements': [
        { type: 'app', pattern: 'src/app' },
        { type: 'pages', pattern: 'src/pages/*' },
        { type: 'features', pattern: 'src/features/*' },
        { type: 'entities', pattern: 'src/entities/*' },
        { type: 'shared', pattern: 'src/shared/*' },
      ],
    },
    rules: {
      'boundaries/dependencies': ['error', { default: 'disallow', policies: layerRules }],
      'boundaries/no-unknown-dependencies': 'error',
    },
  },
  {
    files: ['**/*.html'],
    extends: [angular.configs.templateRecommended, angular.configs.templateAccessibility],
  },
  {
    files: ['**/*.ts'],
    plugins: { 'simple-import-sort': simpleImportSort },
    rules: {
      'simple-import-sort/imports': 'error',
      'simple-import-sort/exports': 'error',
    },
  },
]);
