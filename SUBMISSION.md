# Hedera AI Bounty Submission Draft

Submission has not been sent. This file is a draft for user review.

## Form Fields

- Project name: Fun Basic Hedera Agent
- Bounty: Week 1: Fun Basic Hedera Agent
- Project description: A safe starter Hedera assistant that uses Hedera Agent Kit and defaults to dry-run or return-bytes behavior for fund-moving actions.
- GitHub repository URL: https://github.com/jakub8/hedera-basic-agent-bounty
- Demo or social-media URL: https://github.com/jakub8/hedera-basic-agent-bounty/blob/master/DEMO.md
- Wallet address: 0.0.10488907
- Feedback link: https://github.com/hashgraph/hedera-agent-kit-js/issues/841

## Project Summary

Fun Basic Hedera Agent is a JavaScript demo for the Hedera AI Agent Bounty. It integrates the Hedera Agent Kit, the Hedera Agent Kit LangChain toolkit, and the Hiero Hedera SDK behind a small CLI. The default mode is dry-run so reviewers can see exactly how the agent classifies a request and which Hedera tools it would use before any live credentials are involved.

The agent separates read-only queries from actions that can move funds or write paid data to the ledger. Transfers, token operations, topic creation, and similar write actions require explicit operator approval before live mode can proceed. Live mode also defaults to Hedera Agent Kit `RETURN_BYTE` behavior, keeping a human in the loop for transaction review.

## Demo Script

```bash
npm install
npm test
npm run demo
node src/cli.js --prompt "Transfer 1 HBAR to 0.0.1001"
```

Expected demo points:

- Tests pass.
- The balance prompt returns a dry-run read-only query plan.
- The transfer prompt returns `approval-required`.
- No wallet, bank, or private key is included in the repository.

## Implementation Details

The project uses `@hashgraph/hedera-agent-kit`, `@hashgraph/hedera-agent-kit-langchain`, and `@hiero-ledger/sdk`. The live adapter creates a Hedera SDK client for testnet, previewnet, or mainnet, constructs a `HederaLangchainToolkit` with `allCorePlugins`, and exposes those tools to LangChain. The safety layer runs before live adapter creation so fund-moving prompts are blocked before credentials are read or network calls are attempted.
