import assert from "node:assert/strict";
import test from "node:test";

const { isTurnStart } = await import("./message-display.ts");

const user = { role: "user", content: "check the subagents" };
const toolCall = { role: "assistant", stopReason: "toolUse", content: [{ type: "toolCall", id: "t1", name: "task", arguments: {} }] };
const toolResult = { role: "toolResult", toolCallId: "t1", content: [] };
const answer = (text) => ({ role: "assistant", stopReason: "stop", content: [{ type: "text", text }] });
const asyncResult = { role: "custom", customType: "async-result", content: "job finished", display: true };

test("a background result after the agent stopped starts a new turn", () => {
  const messages = [user, toolCall, toolResult, answer("first answer"), asyncResult, answer("second answer")];
  assert.deepEqual(messages.map((_, i) => isTurnStart(messages, i)), [true, false, false, false, true, false]);
});

test("a background result delivered mid-turn stays in that turn", () => {
  const messages = [user, toolCall, toolResult, asyncResult, answer("answer")];
  assert.equal(isTurnStart(messages, 3), false);
});

test("an aborted or failed turn also ends it", () => {
  const messages = [user, { role: "assistant", stopReason: "aborted", content: [] }, asyncResult];
  assert.equal(isTurnStart(messages, 2), true);
});

test("compaction summaries start a turn as before", () => {
  const messages = [user, toolCall, toolResult, { role: "custom", customType: "compaction", content: "summary" }];
  assert.equal(isTurnStart(messages, 3), true);
});
