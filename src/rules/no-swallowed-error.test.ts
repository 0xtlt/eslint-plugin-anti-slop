import { describe, it } from "vitest";
import { ruleTester } from "../test/rule-tester";
import rule from "./no-swallowed-error";

describe("no-swallowed-error", () => {
	it("flags catch blocks that hide failures", () => {
		ruleTester.run("no-swallowed-error", rule, {
			valid: [
				`try { await run(); } catch (error) { throw error; }`,
				`try { await run(); } catch (error) { report(error); throw error; }`,
				`try { await run(); } catch (error) { return Result.err(error); }`,
				`try { await run(); } catch (error) { logger.error(error); throw error; }`,
			],
			invalid: [
				{
					code: "try { await run(); } catch { }",
					errors: [{ messageId: "empty" }],
				},
				{
					code: "try { await run(); } catch (error) { console.error(error); }",
					errors: [{ messageId: "swallowed" }],
				},
				{
					code: "try { await run(); } catch (error) { return null; }",
					errors: [{ messageId: "swallowed" }],
				},
				{
					code: "try { await run(); } catch (error) { return []; }",
					errors: [{ messageId: "swallowed" }],
				},
			],
		});
	});
});
