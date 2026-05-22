export function credentialsFromEnv(env = process.env) {
  const accountId = env.ACCOUNT_ID || env.HEDERA_ACCOUNT_ID;
  const privateKey = env.PRIVATE_KEY || env.HEDERA_PRIVATE_KEY;

  if (!accountId) {
    throw new Error("Missing ACCOUNT_ID or HEDERA_ACCOUNT_ID for live Hedera mode.");
  }
  if (!privateKey) {
    throw new Error("Missing PRIVATE_KEY or HEDERA_PRIVATE_KEY for live Hedera mode.");
  }

  return { accountId, privateKey };
}

export function resolveNetwork(env = process.env) {
  const network = (env.HEDERA_NETWORK || env.NETWORK || "testnet").toLowerCase();
  if (!["testnet", "previewnet", "mainnet"].includes(network)) {
    throw new Error(`Unsupported Hedera network "${network}". Use testnet, previewnet, or mainnet.`);
  }
  return network;
}

export async function createHederaToolkit({ env = process.env, mode = "return-bytes" } = {}) {
  const { accountId, privateKey } = credentialsFromEnv(env);
  const network = resolveNetwork(env);

  const [{ Client, PrivateKey }, { AgentMode }, pluginsModule, { HederaLangchainToolkit }] =
    await Promise.all([
      import("@hiero-ledger/sdk"),
      import("@hashgraph/hedera-agent-kit"),
      import("@hashgraph/hedera-agent-kit/plugins"),
      import("@hashgraph/hedera-agent-kit-langchain"),
    ]);

  const client =
    network === "mainnet"
      ? Client.forMainnet()
      : network === "previewnet"
        ? Client.forPreviewnet()
        : Client.forTestnet();

  client.setOperator(accountId, parsePrivateKey(PrivateKey, privateKey));

  const executionMode = mode === "autonomous" ? AgentMode.AUTONOMOUS : AgentMode.RETURN_BYTE;
  const toolkit = new HederaLangchainToolkit({
    client,
    configuration: {
      plugins: pluginsModule.allCorePlugins,
      context: { mode: executionMode },
    },
  });

  return {
    client,
    toolkit,
    tools: toolkit.getTools(),
    network,
    mode: executionMode,
  };
}

export async function createLangChainAgent({
  env = process.env,
  mode = "return-bytes",
  modelName = "gpt-4o-mini",
  systemPrompt = defaultSystemPrompt(),
} = {}) {
  if (!env.OPENAI_API_KEY) {
    throw new Error("Missing OPENAI_API_KEY for live LangChain mode.");
  }

  const [{ ChatOpenAI }, langchainModule, hederaRuntime] = await Promise.all([
    import("@langchain/openai"),
    import("langchain"),
    createHederaToolkit({ env, mode }),
  ]);

  if (typeof langchainModule.createAgent !== "function") {
    throw new Error("Installed langchain package does not expose createAgent().");
  }

  return langchainModule.createAgent({
    model: new ChatOpenAI({ model: modelName }),
    tools: hederaRuntime.tools,
    systemPrompt,
  });
}

function parsePrivateKey(PrivateKey, value) {
  try {
    return PrivateKey.fromStringECDSA(value);
  } catch (_ecdsaError) {
    return PrivateKey.fromString(value);
  }
}

function defaultSystemPrompt() {
  return [
    "You are a basic Hedera assistant built for the Week 1 Hedera AI Bounty.",
    "Prefer read-only queries.",
    "For transfers or ledger writes, explain the unsigned transaction plan and wait for explicit operator approval.",
    "Never drain funds, hide fees, or bypass human review.",
  ].join(" ");
}
