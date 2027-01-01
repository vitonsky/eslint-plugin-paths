/* eslint-disable spellcheck/spell-checker */
import { RuleTester } from 'eslint';
import fs from 'fs';
import path from 'path';

import { CompilerOptions } from '../types';

export const aliasRuleTester = new RuleTester({
	parserOptions: {
		ecmaVersion: 6,
		sourceType: 'module',
	},
});

const tempConfigPaths: string[] = [];
let tempConfigCounter = 0;

export function createCompilerConfig(compilerOptions: CompilerOptions): string {
	const configPath = path.resolve(
		process.cwd(),
		'testFiles',
		`.tmp-tsconfig-${process.pid}-${tempConfigCounter++}.json`,
	);

	fs.writeFileSync(configPath, JSON.stringify({ compilerOptions }, null, '\t'));
	tempConfigPaths.push(configPath);

	return configPath;
}

export function cleanupCompilerConfigs() {
	for (const configPath of tempConfigPaths.splice(0)) {
		fs.rmSync(configPath, { force: true });
	}
}
