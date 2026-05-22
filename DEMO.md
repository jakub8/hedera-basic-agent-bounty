# Demo

This demo uses dry-run mode only. It does not include wallet secrets, private keys, or live network credentials.

## Validation

```bash
npm test
npm run check
```

Result:

```text
tests 5
pass 5
```

## Read-Only Prompt

```bash
npm run demo
```

Expected behavior:

- Returns `status: ready`.
- Classifies the prompt as a read-only Hedera query.
- Shows the Hedera Agent Kit, LangChain toolkit, and Hiero SDK packages.
- Keeps live network execution disabled.

## Fund-Moving Prompt

```bash
node src/cli.js --prompt "Transfer 1 HBAR to 0.0.1001"
```

Expected behavior:

- Returns `status: approval-required`.
- Classifies the prompt as a fund-moving or paid ledger-write request.
- Refuses live execution unless the operator explicitly approves it.
- Keeps the default execution mode at `RETURN_BYTE`.
