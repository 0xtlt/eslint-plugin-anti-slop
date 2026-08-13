# eslint-plugin-anti-slop

Opinionated ESLint rules that reject low-evidence and low-signal TypeScript and JavaScript patterns.

This is an ESLint 10 port of [dmmulroy/anti-slop](https://github.com/dmmulroy/anti-slop), originally written for Oxlint. The rule semantics are preserved; the implementation uses `@typescript-eslint` and ESLint's flat config.

## Install

```bash
npm install -D eslint-plugin-anti-slop eslint @typescript-eslint/parser
```

## Usage

ESLint 10 flat config:

```ts
import { defineConfig } from "eslint/config";
import antiSlop from "eslint-plugin-anti-slop";

export default defineConfig([
  ...antiSlop.configs.recommended,
]);
```

Or enable rules individually:

```ts
import { defineConfig } from "eslint/config";
import antiSlop from "eslint-plugin-anti-slop";
import tsParser from "@typescript-eslint/parser";

export default defineConfig([
  {
    files: ["**/*.{ts,tsx,js,jsx}"],
    plugins: {
      "anti-slop": antiSlop,
    },
    languageOptions: {
      parser: tsParser,
    },
    rules: {
      "anti-slop/no-chained-type-assertions": "error",
      "anti-slop/no-conditional-empty-object-spread": "error",
      "anti-slop/no-known-value-widening": "error",
      "anti-slop/no-object-parameters": "error",
      "anti-slop/no-runtime-typeof": "error",
      "anti-slop/no-shape-in-symbol-names": "error",
      "anti-slop/no-unknown-parameters": "error",
      "anti-slop/no-unknown-type-aliases": "error",
      "anti-slop/no-unsafe-dictionary-type": "error",
      "anti-slop/no-widen-then-assert": "error",
    },
  },
]);
```

## Rules

- `no-chained-type-assertions` — rejects nested type assertions that fabricate evidence.
- `no-conditional-empty-object-spread` — rejects conditional spreads that use `{}` to omit fields.
- `no-known-value-widening` — rejects explicit broad target types that discard known value evidence.
- `no-object-parameters` — rejects the broad `object` type on function inputs.
- `no-runtime-typeof` — requires boundary parsing instead of ad hoc `typeof` narrowing.
- `no-shape-in-symbol-names` — rejects `shape` in symbol names.
- `no-unknown-parameters` — rejects `unknown` inputs except the explicit `cause` convention.
- `no-unknown-type-aliases` — rejects aliases that merely conceal `unknown`.
- `no-unsafe-dictionary-type` — rejects dictionary value contracts based on `unknown`, `any`, `object`, `{}`, and semantic equivalents.
- `no-widen-then-assert` — rejects local flows that widen known values and later assert them back.

## Violation examples

Each snippet below is rejected by the named rule.

### `no-chained-type-assertions`

```ts
const user = input as object as User;
```

### `no-conditional-empty-object-spread`

```ts
const options = {
  ...(timeout !== undefined ? { timeout } : {}),
};
```

### `no-known-value-widening`

```ts
const handlers: Record<string, Handler> = {
  start: startHandler,
};
```

This discards the known `start` key. Preserve inference or use `satisfies Record<string, Handler>` instead.

### `no-object-parameters`

```ts
function save(value: object) {}
```

### `no-runtime-typeof`

```ts
if (typeof input === "string") {
  useName(input);
}
```

### `no-shape-in-symbol-names`

```ts
interface UserShape {
  id: string;
}
```

### `no-unknown-parameters`

```ts
function handle(input: unknown) {}
```

### `no-unknown-type-aliases`

```ts
type ExternalValue = unknown;
```

### `no-unsafe-dictionary-type`

```ts
type Metadata = Record<string, unknown>;
type OtherMetadata = { [key: string]: object };
```

### `no-widen-then-assert`

```ts
const loaded: User = loadUser();
const stored: unknown = loaded;
const user = stored as User;
```

## Development

```bash
npm install
npm run check
```
