import assert from "node:assert/strict";
import test from "node:test";

import { runPrompt } from "../src/agent.js";
import { credentialsFromEnv, resolveNetwork } from "../src/hederaKit.js";
import { classifyPrompt, ConsentRequiredError } from "../src/safety.js";

test("classifies balance prompts as read-only queries", () => {
  const classification = classifyPrompt("What is my HBAR balance?");

  assert.equal(classification.kind, "query");
  assert.equal(classification.risk, "read-only");
});

test("dry-run agent advertises Hedera Agent Kit integration without network access", async () => {
  const result = await runPrompt("What is my HBAR balance?");

  assert.equal(result.mode, "dry-run");
  assert.equal(result.status, "ready");
  assert.equal(result.usesHederaAgentKit, true);
  assert.ok(result.toolkitPackages.includes("@hashgraph/hedera-agent-kit"));
  assert.equal(result.safety.liveNetworkDisabled, true);
});

test("fund-moving prompts require approval before live execution", async () => {
  await assert.rejects(
    () => runPrompt("Send 10 HBAR to 0.0.1001", { live: true, env: {} }),
    ConsentRequiredError
  );
});

test("dry-run explains approval requirement for fund-moving prompts", async () => {
  const result = await runPrompt("Transfer 1 HBAR to 0.0.1001");

  assert.equal(result.status, "approval-required");
  assert.equal(result.classification.risk, "funds-or-ledger-write");
  assert.match(result.plan.join(" "), /explicit approval/i);
});

test("supports Hedera credential aliases and network validation", () => {
  const env = {
    HEDERA_ACCOUNT_ID: "0.0.123",
    HEDERA_PRIVATE_KEY: "0xabc",
    HEDERA_NETWORK: "previewnet",
  };

  assert.deepEqual(credentialsFromEnv(env), {
    accountId: "0.0.123",
    privateKey: "0xabc",
  });
  assert.equal(resolveNetwork(env), "previewnet");
  assert.throws(() => resolveNetwork({ HEDERA_NETWORK: "localnet" }), /Unsupported Hedera network/);
});
