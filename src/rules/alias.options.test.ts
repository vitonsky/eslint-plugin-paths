/* eslint-disable spellcheck/spell-checker */
import path from 'path';

import rule from './alias';
import { aliasRuleTester } from './aliasTestUtils';

[
	'testFiles/custom-tsconfig-with-foo-and-qux.json',
	'./testFiles/custom-tsconfig-with-foo-and-qux.json',
	path.resolve('testFiles/custom-tsconfig-with-foo-and-qux.json'),
].forEach((configFilePath) => {
	const options = [
		{
			configFilePath,
		},
	];

	aliasRuleTester.run(
		`paths-alias rule with configFile option "${configFilePath}"`,
		rule,
		{
			valid: [
				{
					name: 'relative import from bar are possible, because used another config',
					filename: path.resolve('./src/index.ts'),
					options,
					code: `import bar from './bar/index';`,
				},
				{
					name: 'import from @foo',
					filename: path.resolve('./src/index.ts'),
					code: `import foo from '@foo';`,
				},
				{
					name: 'import from @qux',
					filename: path.resolve('./src/index.ts'),
					code: `import qux from '@qux';`,
				},
			],
			invalid: [
				{
					name: 'relative import from alias must be fixed',
					filename: path.resolve('./src/index.ts'),
					options,
					code: `import z from './foo/x/y/z';`,
					output: `import z from '@foo/x/y/z';`,
					errors: ['Update import to @foo/x/y/z'],
				},
			],
		},
	);
});

const explicitConfigOptions = [
	{
		configFilePath: path.resolve('testFiles/custom-tsconfig-with-foo-and-qux.json'),
	},
];

aliasRuleTester.run('paths-alias with configFilePath option', rule, {
	valid: [
		// Existing alias imports are allowed when explicit config is used
		{
			name: 'import from @foo with explicit config is allowed',
			filename: path.resolve('./src/index.ts'),
			options: explicitConfigOptions,
			code: `import foo from '@foo';`,
		},
		{
			name: 'import from @qux with explicit config is allowed',
			filename: path.resolve('./src/index.ts'),
			options: explicitConfigOptions,
			code: `import qux from '@qux';`,
		},
	],
	invalid: [
		// Alias from explicit config must be applied
		{
			name: 'relative import to @qux with explicit config must be fixed',
			filename: path.resolve('./src/index.ts'),
			options: explicitConfigOptions,
			code: `import z from './qux/x/y/z';`,
			errors: ['Update import to @qux/x/y/z'],
			output: `import z from '@qux/x/y/z';`,
		},
	],
});

aliasRuleTester.run('paths-alias with ignoredPaths option', rule, {
	valid: [
		// Import target under ignoredPaths must not be converted to alias
		{
			name: 'import under ignored path is allowed',
			filename: path.resolve('./src/index.ts'),
			options: [{ ignoredPaths: ['./foo/x'] }],
			code: `import z from './foo/x/y/z';`,
		},
		{
			name: 'root-relative import under ignored path is allowed',
			filename: path.resolve('./index.ts'),
			options: [{ ignoredPaths: ['src/foo/x'] }],
			code: `import z from 'src/foo/x/y/z';`,
		},
	],
	invalid: [
		// Sibling target outside ignoredPaths still must be converted
		{
			name: 'import outside ignored path must be fixed',
			filename: path.resolve('./src/index.ts'),
			options: [{ ignoredPaths: ['./foo/x'] }],
			code: `import z from './foo/y/z';`,
			errors: ['Update import to @foo/y/z'],
			output: `import z from '@foo/y/z';`,
		},
	],
});
