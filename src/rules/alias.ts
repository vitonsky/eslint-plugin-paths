import { Rule } from 'eslint';
import fs from 'fs';
import { builtinModules } from 'module';
import path from 'path';

import { CompilerOptions } from '../types';
import { getCompilerConfigFromFile } from '../utils/getCompilerConfigFromFile';

function findDirWithFile(filename: string) {
	let dir = path.resolve(filename);

	do {
		dir = path.dirname(dir);
	} while (!fs.existsSync(path.join(dir, filename)) && dir !== '/');

	if (!fs.existsSync(path.join(dir, filename))) {
		return null;
	}

	return dir;
}

function resolveImportPath(importPath: string, filePath: string, baseUrlDir: string) {
	if (importPath.startsWith('.')) {
		return path.resolve(path.dirname(filePath), importPath);
	}

	if (path.isAbsolute(importPath)) {
		return path.normalize(importPath);
	}

	return path.resolve(baseUrlDir, importPath);
}

function isInsideDirectory(filePath: string, dirPath: string) {
	const relativePath = path.relative(dirPath, filePath);
	return (
		relativePath === '' ||
		(relativePath !== '..' &&
			!relativePath.startsWith(`..${path.sep}`) &&
			!path.isAbsolute(relativePath))
	);
}

const builtinModuleNames = new Set([
	...builtinModules,
	...builtinModules.map((moduleName) => `node:${moduleName}`),
]);

function isBuiltinModule(importPath: string) {
	return builtinModuleNames.has(importPath) || importPath.startsWith('node:');
}

function matchesAliasPattern(alias: string, importPath: string) {
	const asteriskIndex = alias.indexOf('*');
	if (asteriskIndex === -1) {
		return importPath === alias;
	}

	const prefix = alias.slice(0, asteriskIndex);
	const suffix = alias.slice(asteriskIndex + 1);

	return (
		importPath.length >= prefix.length + suffix.length &&
		importPath.startsWith(prefix) &&
		importPath.endsWith(suffix)
	);
}

function findAlias(
	compilerOptions: CompilerOptions,
	baseUrlDir: string,
	importPath: string,
	filePath: string,
	isRelativeImport: boolean,
	isBareImport: boolean,
	ignoredPaths: string[] = [],
) {
	for (const [alias, aliasPaths] of Object.entries(compilerOptions.paths)) {
		// TODO: support full featured glob patterns instead of trivial cases like `@utils/*` and `src/utils/*`
		const matchedPath = aliasPaths.find((dirPath) => {
			// Remove last asterisk
			const dirPathBase = path.dirname(path.resolve(baseUrlDir, dirPath));

			// Files inside an alias may keep relative imports, but root-relative
			// and absolute imports still must be converted to the alias
			if (isRelativeImport && isInsideDirectory(filePath, dirPathBase))
				return false;
			if (
				ignoredPaths.some((ignoredPath) =>
					isInsideDirectory(importPath, ignoredPath),
				)
			)
				return false;

			return isInsideDirectory(importPath, dirPathBase);
		});

		if (!matchedPath) continue;

		const matchedPathBase = path.dirname(path.resolve(baseUrlDir, matchedPath));

		// A project-wide alias at the baseUrl root matches every bare specifier,
		// including external packages; don't rewrite bare imports in that case
		if (isBareImport && matchedPathBase === baseUrlDir) continue;

		const relativeImportPath = path
			.relative(matchedPathBase, importPath)
			.split(path.sep)
			.join('/');
		// Remove asterisk from end of alias
		const replacedPathSegments = path.posix
			.join(path.posix.dirname(alias), relativeImportPath)
			.split('/')
			.filter((segment) => segment !== '' && segment !== '.');

		// Add index in path
		return (
			replacedPathSegments.length === 1
				? [...replacedPathSegments, 'index']
				: replacedPathSegments
		).join('/');
	}

	return null;
}

// TODO: implement option to force relative path instead of alias (for remove alias case)
// TODO: add tests
const rule = {
	meta: {
		fixable: 'code',
		schema: {
			type: 'array',
			minItems: 0,
			maxItems: 1,
			items: [
				{
					type: 'object',
					properties: {
						configFilePath: { type: 'string' },
						ignoredPaths: { type: 'array', items: { type: 'string' } },
					},
					additionalProperties: false,
				},
			],
		},
	},
	create(context) {
		const baseDir = findDirWithFile('package.json');
		if (!baseDir) throw new Error("Can't find base dir");

		const [{ ignoredPaths = [], configFilePath = null } = {}] = context.options as [
			{ ignoredPaths: string[]; configFilePath?: string },
		];

		const compilerOptions = getCompilerConfigFromFile(
			baseDir,
			configFilePath ?? undefined,
		);
		if (!compilerOptions) throw new Error('Compiler options did not found');

		const configDir = configFilePath
			? path.dirname(path.resolve(configFilePath))
			: baseDir;
		const baseUrlDir = path.resolve(configDir, compilerOptions.baseUrl ?? '.');

		return {
			ImportDeclaration(node) {
				const importPath = node.source.value;
				if (typeof importPath !== 'string') return;

				const isRelativeImport = importPath.startsWith('.');
				const isBareImport = !isRelativeImport && !path.isAbsolute(importPath);

				// Bare package/built-in imports and existing alias specifiers must
				// not be treated as filesystem paths
				if (
					isBareImport &&
					(isBuiltinModule(importPath) ||
						Object.keys(compilerOptions.paths).some((alias) =>
							matchesAliasPattern(alias, importPath),
						))
				) {
					return;
				}

				const filename = context.filename;

				const resolvedIgnoredPaths = ignoredPaths.map((ignoredPath) =>
					path.normalize(path.join(path.dirname(filename), ignoredPath)),
				);

				const absolutePath = resolveImportPath(importPath, filename, baseUrlDir);

				const replacement = findAlias(
					compilerOptions,
					baseUrlDir,
					absolutePath,
					filename,
					isRelativeImport,
					isBareImport,
					resolvedIgnoredPaths,
				);

				if (!replacement) return;

				context.report({
					node,
					message: `Update import to ${replacement}`,
					fix(fixer) {
						const acceptableQuoteSymbols = [`'`, `"`];
						const originalStringQuote = node.source.raw?.slice(0, 1);
						const quote =
							originalStringQuote &&
							acceptableQuoteSymbols.includes(originalStringQuote)
								? originalStringQuote
								: acceptableQuoteSymbols[0];

						return fixer.replaceText(
							node.source,
							quote + replacement + quote,
						);
					},
				});
			},
		};
	},
} satisfies Rule.RuleModule;

export default rule;
