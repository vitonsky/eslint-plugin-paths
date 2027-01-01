# Flat config example

Smokehouse example for ESLint 9/10 flat config with `@typescript-eslint/parser`.

`tsconfig.json` defines `@foo/*`, `@utils/*`, and `@config/*`. The intentionally invalid imports cover bare `baseUrl` paths, relative/alias directory imports, nested alias targets, cross-alias relative imports, and quote preservation. The greeting program builds with esbuild and runs with Node, producing `Hello WORLD! FLAT CONFIG DEMO` before and after `eslint --fix`.

## Run

```sh
npm run smoke:pack && npx smokehouse --task flat-config
```

Standalone: copy the directory, `npm install`, then `npm run build`, `npm start`, `npm run lint`, or `npm run fix`.
