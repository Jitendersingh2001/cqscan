import fs from "fs";
import path from "path";
import { execSync } from "child_process";

export async function runInit(): Promise<void> {
  // eslint-disable-next-line no-console
  console.log("Initializing cqscan...");
  
  const rcPath = path.resolve(process.cwd(), ".cqscanrc.json");
  if (!fs.existsSync(rcPath)) {
    const defaultConfig = {
      rules: {
        eslint: { enabled: true },
        solid: { enabled: true }
      },
      languages: ["js", "ts"]
    };
    fs.writeFileSync(rcPath, JSON.stringify(defaultConfig, null, 2));
    // eslint-disable-next-line no-console
    console.log("Created .cqscanrc.json");
  }

  try {
    execSync("npm i -D husky", { stdio: "inherit" });
    execSync("npx husky install", { stdio: "inherit" });
    execSync(`npx husky add .husky/pre-commit "npx cqscan scan --staged"`, { stdio: "inherit" });
    // eslint-disable-next-line no-console
    console.log("Husky pre-commit hook installed");
  } catch (e: unknown) {
    const errorMessage = e instanceof Error ? e.message : String(e);
    // eslint-disable-next-line no-console
    console.error("Failed to install husky:", errorMessage);
    process.exit(1);
  }
}