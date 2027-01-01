import tsParser from '@typescript-eslint/parser';
import paths from 'eslint-plugin-paths';

export default [
	{
		ignores: ['**/*.js'],
	},
	{
		files: ['**/*.ts'],
		languageOptions: {
			parser: tsParser,
			sourceType: 'module',
		},
		plugins: {
			paths,
		},
		rules: {
			'paths/alias': 'error',
		},
	},
];
