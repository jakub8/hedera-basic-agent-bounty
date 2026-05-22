import { createLangChainAgent } from "./hederaKit.js";
import { assertSensitiveActionApproved, classifyPrompt } from "./safety.js";

export class FunHederaAgent {
  async run(prompt, options = {}) {
    const classification = classifyPrompt(prompt);
    const approved = Boolean(options.approveSpend);

    if (options.live) {
      assertSensitiveActionApproved(classification, approved);
      const agent = await createLangChainAgent({
        env: options.env,
        mode: options.mode || "return-bytes",
        modelName: options.modelName,
      });
      const response = await agent.invoke({
        messages: [{ role: "user", content: prompt }],
      });
      return {
        status: "executed",
        mode: "live",
        classification,
        response,
      };
    }

    return {
      status: classification.risk === "funds-or-ledger-write" ? "approval-required" : "ready",
      mode: "dry-run",
      prompt,
      classification,
      usesHederaAgentKit: true,
      toolkitPackages: [
        "@hashgraph/hedera-agent-kit",
        "@hashgraph/hedera-agent-kit-langchain",
        "@hiero-ledger/sdk",
      ],
      plan: dryRunPlan(classification),
      safety: {
        liveNetworkDisabled: true,
        requiresApprovalForFundsOrLedgerWrites: true,
        defaultExecutionMode: "RETURN_BYTE",
      },
    };
  }
}

export async function runPrompt(prompt, options = {}) {
  const agent = new FunHederaAgent();
  return agent.run(prompt, options);
}

function dryRunPlan(classification) {
  if (classification.kind === "transaction") {
    return [
      "Classify the requested Hedera action.",
      "Prepare the Hedera Agent Kit tool call in return-bytes mode.",
      "Show fees, recipient, amount, and memo to the operator.",
      "Wait for explicit approval before any live network call.",
    ];
  }

  if (classification.kind === "query") {
    return [
      "Create a Hedera SDK client for the selected network.",
      "Attach Hedera Agent Kit query tools through the LangChain toolkit.",
      "Ask the agent to answer with the relevant read-only account or network information.",
    ];
  }

  return [
    "Explain the Hedera concept in plain language.",
    "Suggest the relevant Agent Kit tool if the user wants to try it later.",
    "Keep the response read-only unless the operator explicitly changes mode.",
  ];
}
