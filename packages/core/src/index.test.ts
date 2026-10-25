import test from "node:test";
import assert from "node:assert/strict";
import { runAgent } from "./index";

test("rejects an unknown provider before network access", async () => {
  await assert.rejects(() => runAgent({ goal: "test", mode: "manual", provider: "invalid" as any }), /Unsupported provider/);
});
