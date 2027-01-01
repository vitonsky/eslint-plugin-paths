/* eslint-disable spellcheck/spell-checker */
import { RuleTester } from 'eslint';
import path from 'path';

import rule from './alias';

const tester = new RuleTester({
	parserOptions: {
		// eslint-disable-next-line spellcheck/spell-checker
		ecmaVersion: 6,
		sourceType: 'module',
	},
});

tester.run('paths-alias', rule, {
	valid: [
		{
			name: 'relative import from not an alias directory are allowed',
			filename: path.resolve('./src/index.ts'),
			code: `import baz from './baz/index';`,
		},
		{
			name: 'import from an alias root are possible',
			filename: path.resolve('./src/index.ts'),
			code: `import baz from '@foo';`,
		},
		{
			name: 'files in alias directory may import files from the same alias',
			filename: path.resolve('./src/foo/index.ts'),
			code: `import z from '@foo/x/y/z';`,
		},
		{
			name: 'files in alias directory may import files from another aliases',
			filename: path.resolve('./src/foo/index.ts'),
			code: `import z from '@bar/x/y/z';`,
		},
		// Relative imports inside an alias directory are intentionally kept relative
		{
			name: 'relative imports from subdirectory is allowed for files inside alias',
			filename: path.resolve('./src/foo/index.ts'),
			code: `import z from './x/y/z';`,
		},
		{
			name: 'relative imports from subdirectory is allowed for files inside alias (case with escalate directory)',
			filename: path.resolve('./src/foo/x/y/z/index.ts'),
			code: `import foo from '../../../index';`,
		},
		{
			name: 'relative imports from subdirectory is allowed for files inside alias (case with out of alias directory)',
			filename: path.resolve('./src/foo/x/y/z/index.ts'),
			code: `import foo from '../../../../index';`,
		},
		// Bare import of an external package; resolved under baseUrl and not matching any alias
		{
			name: 'external package import is allowed',
			filename: path.resolve('./src/index.ts'),
			code: `import react from 'react';`,
		},
		// Bare root-relative path outside any configured alias directory
		{
			name: 'path outside alias directories is allowed',
			filename: path.resolve('./src/index.ts'),
			code: `import z from 'src/unknown/x/y/z';`,
		},
		// Relative import escaping and re-entering the same alias is still relative
		{
			name: 'relative import re-entering same alias from inside alias is allowed',
			filename: path.resolve('./src/foo/index.ts'),
			code: `import z from '../foo/x/y/z';`,
		},
	],
	invalid: [
		{
			name: 'relative import from alias must be fixed',
			filename: path.resolve('./src/index.ts'),
			code: `import z from './foo/x/y/z';`,
			errors: ['Update import to @foo/x/y/z'],
			output: `import z from '@foo/x/y/z';`,
		},
		{
			name: 'relative named import from alias must be fixed',
			filename: path.resolve('./src/nested/index.ts'),
			code: `import { x } from '../qux/x/y/z';`,
			errors: ['Update import to @qux/x/y/z'],
			output: `import { x } from '@qux/x/y/z';`,
		},
		{
			name: 'absolute import from alias must be fixed',
			filename: path.resolve('./src/index.ts'),
			code: `import z from '${path.resolve('./src/foo/x/y/z')}';`,
			errors: ['Update import to @foo/x/y/z'],
			output: `import z from '@foo/x/y/z';`,
		},
		{
			name: 'relative import from alias used in another alias must be fixed',
			filename: path.resolve('./src/foo/index.ts'),
			code: `import z from '../bar/x/y/z';`,
			errors: ['Update import to @bar/x/y/z'],
			output: `import z from '@bar/x/y/z';`,
		},
		{
			name: 'quotes style for string must be preserved for any fix',
			filename: path.resolve('./src/index.ts'),
			code: `import z from "./foo/x/y/z";`,
			errors: ['Update import to @foo/x/y/z'],
			output: `import z from "@foo/x/y/z";`,
		},
		// Root-relative import from outside the alias directory must be fixed
		{
			name: 'root-relative import from outside alias directory must be fixed',
			filename: path.resolve('./src/index.ts'),
			code: `import z from 'src/foo/x/y/z';`,
			errors: ['Update import to @foo/x/y/z'],
			output: `import z from '@foo/x/y/z';`,
		},
		// Root-relative import must be converted even if the file is inside the alias directory
		{
			name: 'root-relative import from inside alias directory must be fixed',
			filename: path.resolve('./src/foo/index.ts'),
			code: `import z from 'src/foo/x/y/z';`,
			errors: ['Update import to @foo/x/y/z'],
			output: `import z from '@foo/x/y/z';`,
		},
		// Absolute filesystem import inside alias directory must be converted to the alias
		{
			name: 'absolute import from inside alias directory must be fixed',
			filename: path.resolve('./src/foo/index.ts'),
			code: `import z from '${path.resolve('./src/foo/x/y/z')}';`,
			errors: ['Update import to @foo/x/y/z'],
			output: `import z from '@foo/x/y/z';`,
		},
		// Import targeting the alias directory itself resolves to its index module
		{
			name: 'relative import from alias directory must be fixed to index',
			filename: path.resolve('./src/index.ts'),
			code: `import z from './foo';`,
			errors: ['Update import to @foo/index'],
			output: `import z from '@foo/index';`,
		},
		{
			name: 'root-relative import from alias directory must be fixed to index',
			filename: path.resolve('./src/index.ts'),
			code: `import z from 'src/foo';`,
			errors: ['Update import to @foo/index'],
			output: `import z from '@foo/index';`,
		},
		// Bare root-relative import from nested file outside alias (issue #169 shape)
		{
			name: 'root-relative import from nested file must be fixed',
			filename: path.resolve('./src/core/features/workspaces/controller.ts'),
			code: `import z from 'src/foo/x/y/z';`,
			errors: ['Update import to @foo/x/y/z'],
			output: `import z from '@foo/x/y/z';`,
		},
	],
});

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

	tester.run(`paths-alias rule with configFile option "${configFilePath}"`, rule, {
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
	});
});

const nonRootConfigOptions = [
	{
		configFilePath: path.resolve('testFiles/custom-tsconfig-with-baseurl.json'),
	},
];

tester.run('paths-alias with non-root base path', rule, {
	valid: [
		// External package import is resolved under baseUrl and doesn't match alias
		{
			name: 'external package import is allowed with non-root base path',
			filename: path.resolve('./src/index.ts'),
			options: nonRootConfigOptions,
			code: `import react from 'react';`,
		},
	],
	invalid: [
		// Relative import is resolved from file and matched against baseUrl-relative alias target
		{
			name: 'relative import must be fixed with non-root base path',
			filename: path.resolve('./src/index.ts'),
			options: nonRootConfigOptions,
			code: `import z from './foo/x/y/z';`,
			errors: ['Update import to @foo/x/y/z'],
			output: `import z from '@foo/x/y/z';`,
		},
		// Bare import is resolved against baseUrl (`src`) and matched to alias target
		{
			name: 'root-relative import must be fixed with non-root base path',
			filename: path.resolve('./src/index.ts'),
			options: nonRootConfigOptions,
			code: `import z from 'foo/x/y/z';`,
			errors: ['Update import to @foo/x/y/z'],
			output: `import z from '@foo/x/y/z';`,
		},
	],
});

tester.run('paths-alias with ignoredPaths option', rule, {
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

const overlappingAliasesOptions = [
	{
		configFilePath: path.resolve(
			'testFiles/custom-tsconfig-with-overlapping-aliases.json',
		),
	},
];

tester.run('paths-alias with overlapping alias prefixes', rule, {
	valid: [
		// Relative import inside its own alias must stay relative
		{
			name: 'relative import inside overlapping alias is allowed',
			filename: path.resolve('./src/foobar/index.ts'),
			options: overlappingAliasesOptions,
			code: `import z from './x/y/z';`,
		},
	],
	invalid: [
		// Path with shared prefix must match the full directory segment, not @foo
		{
			name: 'relative import from overlapping alias must be fixed to correct alias',
			filename: path.resolve('./src/index.ts'),
			options: overlappingAliasesOptions,
			code: `import z from './foobar/x/y/z';`,
			errors: ['Update import to @foobar/x/y/z'],
			output: `import z from '@foobar/x/y/z';`,
		},
		{
			name: 'root-relative import from overlapping alias must be fixed to correct alias',
			filename: path.resolve('./src/index.ts'),
			options: overlappingAliasesOptions,
			code: `import z from 'src/foobar/x/y/z';`,
			errors: ['Update import to @foobar/x/y/z'],
			output: `import z from '@foobar/x/y/z';`,
		},
	],
});

const fallbackTargetsOptions = [
	{
		configFilePath: path.resolve(
			'testFiles/custom-tsconfig-with-fallback-targets.json',
		),
	},
];

tester.run('paths-alias with fallback alias targets', rule, {
	valid: [
		// External package import doesn't match any target
		{
			name: 'external package import is allowed with fallback targets',
			filename: path.resolve('./src/index.ts'),
			options: fallbackTargetsOptions,
			code: `import react from 'react';`,
		},
	],
	invalid: [
		{
			name: 'import from second alias target must be fixed',
			filename: path.resolve('./src/index.ts'),
			options: fallbackTargetsOptions,
			code: `import z from '../vendor/foo/x/y/z';`,
			errors: ['Update import to @foo/x/y/z'],
			output: `import z from '@foo/x/y/z';`,
		},
	],
});

const explicitConfigOptions = [
	{
		configFilePath: path.resolve('testFiles/custom-tsconfig-with-foo-and-qux.json'),
	},
];

tester.run('paths-alias with configFilePath option', rule, {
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
