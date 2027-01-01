/* eslint-disable spellcheck/spell-checker */
import path from 'path';

import rule from './alias';
import { aliasRuleTester } from './aliasTestUtils';

const nonRootConfigOptions = [
	{
		configFilePath: path.resolve('testFiles/custom-tsconfig-with-baseurl.json'),
	},
];

aliasRuleTester.run('paths-alias with non-root base path', rule, {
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

const noBasePathConfigOptions = [
	{
		configFilePath: path.resolve('testFiles/custom-tsconfig-without-baseurl.json'),
	},
];

aliasRuleTester.run('paths-alias without base path', rule, {
	valid: [
		// External package imports are ignored when baseUrl is omitted
		{
			name: 'external package import is allowed without base path',
			filename: path.resolve('./src/index.ts'),
			options: noBasePathConfigOptions,
			code: `import react from 'react';`,
		},
	],
	invalid: [
		// Issue #75: alias replacement must work when baseUrl is omitted
		{
			name: 'relative import must be fixed to alias without base path',
			filename: path.resolve('./src/tests/test/test.ts'),
			options: noBasePathConfigOptions,
			code: `import { userRouter } from '../../routers/userRouter';`,
			errors: ['Update import to ~/routers/userRouter'],
			output: `import { userRouter } from '~/routers/userRouter';`,
		},
	],
});
