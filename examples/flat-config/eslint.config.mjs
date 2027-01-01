import paths from 'eslint-plugin-paths';

export default [
	{
		files: ['**/*.js'],
		languageOptions: {
			ecmaVersion: 'latest',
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
