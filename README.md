# Fun Basic Hedera Agent

Local submission package for the Hedera AI Agent Bounty Week 1 task, "Fun Basic Hedera Agent".

- Bounty source: https://ai-bounties.hedera.com/
- Reward: $500 in HBAR
- Current bounty: Week 1, "Fun Basic Hedera Agent"
- Submission status: prepared for public submission

## What It Does

This is a small JavaScript Hedera assistant that wires the Hedera Agent Kit into a LangChain-ready runtime while keeping the default path safe for local review.

The default dry-run mode classifies a prompt, describes the Hedera Agent Kit tools it would use, and refuses to perform fund-moving or paid ledger-write actions without explicit operator approval. Live mode can be enabled later with Hedera testnet credentials and an OpenAI key.

## Setup

```bash
npm install
npm test
npm run demo
```

For live testnet mode, create `.env` from `.env.example`:

```bash
cp .env.example .env
```

Then set `ACCOUNT_ID`, `PRIVATE_KEY`, `HEDERA_NETWORK=testnet`, and `OPENAI_API_KEY`.

## Usage

Dry-run a read-only query:

```bash
npm run demo
```

Dry-run a transaction request:

```bash
node src/cli.js --prompt "Transfer 1 HBAR to 0.0.1001"
```

Live mode keeps the Hedera Agent Kit in `RETURN_BYTE` mode by default:

```bash
node src/cli.js --live --prompt "What's my HBAR balance?"
```

Fund-moving or ledger-write prompts require a second explicit approval flag:

```bash
node src/cli.js --live --approve-spend --prompt "Transfer 1 HBAR to 0.0.1001"
```

Use testnet credentials for demos. Mainnet use should remain human-in-the-loop.

## Safety Model

- Dry-run mode is the default and does not make network calls.
- Prompts that look like transfers, token actions, topic creation, or paid ledger writes are classified as `funds-or-ledger-write`.
- Live fund-moving prompts throw unless `--approve-spend` is provided.
- Live mode defaults to Hedera Agent Kit `RETURN_BYTE` mode, so the agent prepares transaction bytes rather than silently submitting them.
- The README and submission notes tell the user to provide wallet and public URLs later.

## Submission Checklist

- Publish this folder as a public GitHub repository.
- Use `DEMO.md` as the demo transcript for `npm test`, `npm run demo`, and a dry-run transfer prompt.
- Post the feedback in `FEEDBACK_DRAFT.md` to the Hedera Agent Kit feedback issue tracker or X.
- Fill out `SUBMISSION.md` with the final repo URL, demo URL, feedback URL, and wallet address.
- Submit at https://ai-bounties.hedera.com/ before the Week 1 deadline.
