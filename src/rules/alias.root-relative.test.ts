/* eslint-disable spellcheck/spell-checker */
import path from 'path';

import rule from './alias';
import { aliasRuleTester } from './aliasTestUtils';

aliasRuleTester.run('paths-alias root-relative imports', rule, {
	valid: [
		// Bare root-relative path outside configured alias directories is ignored
		{
			name: 'root-relative path outside aliases is allowed',
			filename: path.resolve('./src/index.ts'),
			code: `import z from 'src/unknown/x/y/z';`,
		},
	],
	invalid: [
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
