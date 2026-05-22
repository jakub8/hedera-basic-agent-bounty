# Hedera Agent Kit Feedback Draft

Post this as a GitHub issue or short X thread before submitting the bounty form.

Title: Make return-bytes and human approval examples more prominent in the quick start

Feedback:

While building a small Week 1 Hedera AI Bounty agent, the Agent Kit quick start made it easy to wire a Hedera SDK client, `allCorePlugins`, and `HederaLangchainToolkit` into a LangChain agent. The main place I had to slow down was safety. The docs mention `AgentMode.RETURN_BYTE`, but the quick-start example uses autonomous mode, and a new builder might copy that into a fund-moving demo before thinking through consent and mainnet risk.

Suggested improvement:

- Add a "safe default" quick-start variant that uses `AgentMode.RETURN_BYTE`.
- Show an explicit approval step for transfers and other paid ledger writes.
- Include a small prompt classifier or policy snippet that blocks transfer-like requests until the operator confirms amount, recipient, memo, network, and fee.
- Call out the recommended default for bounty demos and public examples.

This would make it easier for first-time Agent Kit users to build impressive demos without accidentally creating agents that can move user funds without review.
