# CQScan — Git Hook–Based Code Quality Scanner

## Overview
CQScan is a **polyglot-friendly** code quality scanner that integrates directly with Git pre-commit hooks.  
Its primary goal is to **block commits with critical architecture or quality violations** while staying **extensible** for multiple languages and rule sets (starting with JavaScript & TypeScript).

The project draws inspiration from **SonarQube rules**, **SOLID principles**, and **design pattern checks**, but is designed to run **locally** in milliseconds without requiring a server.

---

## Current Goals (Phase 1)
- ✅ Support **JavaScript/TypeScript** via ESLint + basic SOLID heuristics.
- ✅ Automatically integrate with Git pre-commit via **Husky**.
- ✅ Configurable via `.cqscanrc.json`.
- ✅ Plugin-friendly architecture so adding a new language or rule requires minimal changes.

---

## Future Goals (Phase 2+)
- Python, PHP, Java, C#, and Go support.
- AI-assisted refactoring suggestions.
- Sonar-compatible rule import/export.
- `cqscan fix` command for autofixable issues.
- AST-driven SOLID/design pattern detection.
- GitHub Actions integration (CI mode).

---

## Architecture
```
cqscan/
├── bin/                  # CLI entrypoints
├── src/
│   ├── cli/              # Command-line interface logic
│   ├── core/             # File scanning, rule engine, reporters
│   ├── rules/            # Language-specific rules
│   └── hooks/            # Git hook shims
├── config/               # Default configuration
└── .cqscanrc.json        # Project-specific overrides
```

**Key Modules:**
- **fileScanner.js** → Detect staged files for scanning.
- **ruleEngine.js** → Orchestrate multiple rules (ESLint, SOLID, etc.).
- **reporter.js** → Pretty-print scan results.
- **rules/** → Each rule is self-contained and returns a standardized issue object.

---

## Installation (Developer Mode)
```bash
# Clone locally for development
git clone <repo-url>
cd cqscan
npm install

# Link package locally for testing
npm link
cqscan init
```

---

## Usage
- **Init in project**  
  ```bash
  cqscan init
  ```
  Installs Husky and sets up pre-commit hook.

- **Scan staged files**  
  ```bash
  cqscan scan --staged
  ```

- **Scan entire project**  
  ```bash
  cqscan scan
  ```

---

## Config
`.cqscanrc.json` overrides `config/default-config.json`.

Example:
```json
{
  "rules": {
    "eslint": { "enabled": true },
    "solid": { "enabled": true, "severity": "error" }
  },
  "languages": ["js", "ts"],
  "thresholds": {
    "maxFunctionLines": 120,
    "maxCyclomaticComplexity": 12
  }
}
```

---

## Extending CQScan
1. **Add a new rule**
   - Create `src/rules/<your-rule>.ts`
   - Export `runChecks(code, filePath)` returning an array of `{ file, line, message, severity }`.

2. **Add a new language**
   - Update `fileScanner` to include extensions.
   - Create new rules under `src/rules/<lang>/`.
   - Use AST parser for that language.

3. **Integrate with Sonar**
   - Create `sonarAdapter` to run or parse Sonar rules locally.

---

## Contributing
- Fork, branch, and PR.
- Write unit tests for new rules.
- Follow existing code style and architecture.

---

## License
MIT — free for personal and commercial use.
