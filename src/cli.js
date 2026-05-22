#!/usr/bin/env node
import "dotenv/config";

import { parseArgs } from "node:util";
import { pathToFileURL } from "node:url";

import { runPrompt } from "./agent.js";
import { ConsentRequiredError } from "./safety.js";

export function parseCliArgs(argv) {
  const { values } = parseArgs({
    args: argv,
    options: {
      prompt: { type: "string", short: "p", default: "What's my HBAR balance?" },
      live: { type: "boolean", default: false },
      "approve-spend": { type: "boolean", default: false },
      mode: { type: "string", default: "return-bytes" },
      model: { type: "string", default: "gpt-4o-mini" },
    },
  });

  return {
    prompt: values.prompt,
    live: values.live,
    approveSpend: values["approve-spend"],
    mode: values.mode,
    modelName: values.model,
  };
}

export async function main(argv = process.argv.slice(2)) {
  try {
    const options = parseCliArgs(argv);
    const result = await runPrompt(options.prompt, options);
    console.log(JSON.stringify(result, null, 2));
    return 0;
  } catch (error) {
    const code = error instanceof ConsentRequiredError ? 2 : 1;
    console.error(error.message);
    return code;
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  process.exit(await main());
}
