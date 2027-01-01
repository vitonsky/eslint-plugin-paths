/* eslint-disable spellcheck/spell-checker */
import path from 'path';

import rule from './alias';
import {
	aliasRuleTester,
	cleanupCompilerConfigs,
	createCompilerConfig,
} from './aliasTestUtils';

afterAll(cleanupCompilerConfigs);

const overlappingAliasesOptions = [
	{
		configFilePath: createCompilerConfig({
			baseUrl: '..',
			paths: {
				'@foo/*': ['src/foo/*'],
				'@foobar/*': ['src/foobar/*'],
			},
		}),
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
		configFilePath: createCompilerConfig({
			baseUrl: '..',
			paths: {
				'@foo/*': ['src/foo/*', 'vendor/foo/*'],
			},
		}),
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

const rootAliasConfigOptions = [
	{
		configFilePath: createCompilerConfig({
			baseUrl: '..',
			paths: {
				'@/*': ['./*'],
			},
		}),
	},
];

aliasRuleTester.run('paths-alias with project-wide alias', rule, {
	valid: [
		// Project-wide alias must not rewrite external package imports
		{
			name: 'external package import is allowed with project-wide alias',
			filename: path.resolve('./src/index.ts'),
			options: rootAliasConfigOptions,
			code: `import react from 'react';`,
		},
		// Node built-ins must not be treated as local filesystem paths
		{
			name: 'node builtin import is allowed with project-wide alias',
			filename: path.resolve('./src/index.ts'),
			options: rootAliasConfigOptions,
			code: `import fs from 'node:fs';`,
		},
		// Existing alias specifiers must not be prefixed again
		{
			name: 'existing alias import is allowed with project-wide alias',
			filename: path.resolve('./src/index.ts'),
			options: rootAliasConfigOptions,
			code: `import { utils } from '@/utils';`,
		},
	],
	invalid: [
		// Absolute import must be converted to project-wide alias
		{
			name: 'absolute import must be fixed with project-wide alias',
			filename: path.resolve('./src/index.ts'),
			options: rootAliasConfigOptions,
			code: `import z from '${path.resolve('./src/foo/x/y/z')}';`,
			errors: ['Update import to @/src/foo/x/y/z'],
			output: `import z from '@/src/foo/x/y/z';`,
		},
	],
});
