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
	],
});
