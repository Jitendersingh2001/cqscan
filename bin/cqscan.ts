#!/usr/bin/env node
import { runInit } from "../src/cli/init";
import { runScan } from "../src/cli/scan";

const args = process.argv.slice(2);

(async () => {
  if (args[0] === "init") {
    await runInit();
  } else if (args[0] === "scan") {
    await runScan({ staged: args.includes("--staged") });
  } else {
    console.log("Usage: cqscan <init|scan> [--staged]");
    process.exit(1);
  }
})();