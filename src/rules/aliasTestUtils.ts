/* eslint-disable spellcheck/spell-checker */
import { RuleTester } from 'eslint';

export const aliasRuleTester = new RuleTester({
	parserOptions: {
		ecmaVersion: 6,
		sourceType: 'module',
	},
});
