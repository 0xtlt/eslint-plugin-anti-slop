# @0xtlt/eslint-plugin-anti-slop

ESLint 9 plugin that flags high-confidence **AI slop**: unfinished stubs, swallowed errors, type escapes, narrator comments, decorative banners, placeholder copy, and redundant boolean returns.

The unscoped npm name `eslint-plugin-anti-slop` is already taken. This package is published as [`@0xtlt/eslint-plugin-anti-slop`](https://github.com/0xtlt/eslint-plugin-anti-slop).

## Install

```bash
pnpm add -D @0xtlt/eslint-plugin-anti-slop
```

Peer dependency: ESLint 9+.

## Usage

```js
import { defineConfig } from "eslint/config";
import antiSlop from "@0xtlt/eslint-plugin-anti-slop";

export default defineConfig([
	...antiSlop.configs.recommended,
]);
```

Strict mode turns every rule into an error:

```js
export default defineConfig([
	...antiSlop.configs.strict,
]);
```

The plugin namespace is `anti-slop`, so individual rules are `anti-slop/<rule-name>`.

## Rules

| Rule | Recommended | What it catches |
| --- | --- | --- |
| `anti-slop/no-unimplemented` | error | `throw new Error("Not implemented")`, `notImplemented()`, and TODOs that still say "implement this" |
| `anti-slop/no-swallowed-error` | error | Empty catches, `console.*` only, or dummy `return null` / `[]` / `{}` |
| `anti-slop/no-type-escape` | error | `as any`, `<any>`, `as unknown as T`, and bare `@ts-ignore` / `@ts-expect-error` |
| `anti-slop/no-placeholder-copy` | warn | `Lorem ipsum`, `John Doe`, `Coming soon`, `Your text here` |
| `anti-slop/no-narrator-comments` | warn | `First, we validate the input`, `Let's iterate`, `This function will...` |
| `anti-slop/no-banner-comments` | warn | `// ===== Helpers =====` and similar decorative banners |
| `anti-slop/no-redundant-boolean` | warn | `return cond ? true : false` and `if (cond) return true; return false;` |

JSDoc, license headers, and comments that add non-obvious context are left alone.

## Example

```ts
// First, we validate the input
export function save(data: unknown) {
	try {
		return data as any;
	} catch (error) {
		console.error(error);
		return null;
	}
}
```

Recommended config reports:

- narrator comment
- `as any`
- swallowed error

## Development

```bash
pnpm install
pnpm check
```

`pnpm check` runs Biome, `tsc`, tests, and the library build.
