import { noWidenThenAssertRule } from "./no-widen-then-assert.js";
import { ruleTester } from "../test/rule-tester.js";

const error = { messageId: "widenThenAssert" as const };

ruleTester.run("no-widen-then-assert", noWidenThenAssertRule, {
  valid: [
    "const loaded: User = loadUser(); const user = loaded;",
    "const stored: unknown = getExternal(); const user = stored as User;",
    "const loaded: User = loadUser(); const user = loaded as User;",
    "let stored: unknown = loaded; stored = other; const user = stored as User;",
    "const stored = loaded as User;",
    "function f(stored: unknown) { return stored as User; }",
    "const stored: unknown = loaded as unknown; const user = stored as unknown;",
  ],
  invalid: [
    {
      code: "const loaded: User = loadUser(); const stored: unknown = loaded; const user = stored as User;",
      errors: [{ ...error, data: { name: "stored" } }],
    },
    {
      code: "const loaded: User = loadUser(); const stored = loaded as unknown; const user = stored as User;",
      errors: [{ ...error, data: { name: "stored" } }],
    },
    {
      code: "const loaded = { id: '1' }; const stored: unknown = loaded; const user = stored as User;",
      errors: [{ ...error, data: { name: "stored" } }],
    },
    {
      code: "const loaded: User = loadUser(); const stored: object = loaded; const user = stored as User;",
      errors: [{ ...error, data: { name: "stored" } }],
    },
    {
      code: "const loaded: User = loadUser(); const stored: any = loaded; const user = <User>stored;",
      errors: [{ ...error, data: { name: "stored" } }],
    },
  ],
});
