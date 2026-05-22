export class ConsentRequiredError extends Error {
  constructor(message, details = {}) {
    super(message);
    this.name = "ConsentRequiredError";
    this.details = details;
  }
}

const SPEND_WORDS =
  /\b(send|transfer|pay|airdrop|approve|allowance|mint|burn|wipe|freeze|associate|dissociate|delete account|create token|create topic|submit message)\b/i;
const VALUE_WORDS = /\b(hbar|tinybar|token|tokens|nft|usdc|wallet|account)\b/i;
const QUERY_WORDS = /\b(balance|balances|info|status|exchange rate|transaction record|topic info|account info|token info)\b/i;

export function classifyPrompt(prompt) {
  const text = normalizePrompt(prompt);

  if (SPEND_WORDS.test(text) || (VALUE_WORDS.test(text) && /\b(to|from|for)\b/i.test(text))) {
    return {
      kind: "transaction",
      risk: "funds-or-ledger-write",
      action: "requires-explicit-approval",
      reason:
        "The prompt appears to request a fund movement or paid ledger write, so live execution must stay blocked until the operator approves it.",
    };
  }

  if (QUERY_WORDS.test(text)) {
    return {
      kind: "query",
      risk: "read-only",
      action: "safe-to-plan",
      reason: "The prompt looks like a read-only Hedera network query.",
    };
  }

  return {
    kind: "education",
    risk: "read-only",
    action: "safe-to-plan",
    reason: "The prompt can be answered without spending funds or writing to the ledger.",
  };
}

export function assertSensitiveActionApproved(classification, approved) {
  if (classification.risk !== "funds-or-ledger-write") {
    return;
  }

  if (!approved) {
    throw new ConsentRequiredError(
      "This request can move funds or write paid data to Hedera. Re-run with explicit approval after reviewing the plan.",
      { classification }
    );
  }
}

function normalizePrompt(prompt) {
  if (typeof prompt !== "string" || prompt.trim().length === 0) {
    throw new TypeError("prompt must be a non-empty string");
  }
  return prompt.trim();
}
