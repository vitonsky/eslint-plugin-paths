/* eslint-disable spellcheck/spell-checker */
import path from 'path';

import rule from './alias';
import { aliasRuleTester } from './aliasTestUtils';

const overlappingAliasesOptions = [
	{
		configFilePath: path.resolve(
			'testFiles/custom-tsconfig-with-overlapping-aliases.json',
		),
	},
];

aliasRuleTester.run('paths-alias with overlapping alias prefixes', rule, {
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

aliasRuleTester.run('paths-alias with fallback alias targets', rule, {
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
