# Security policy

## Supported versions
- Before 1.0: only the latest `0.x` minor gets fixes.
- From 1.0: the latest minor of the current major, plus security fixes for the previous major for 6 months after a new major ships.

## Reporting
Report vulnerabilities privately through GitHub: **Security → Report a vulnerability** in this repository. Do not open public issues for them.

- **First response:** within 7 days.
- **Fix or mitigation plan:** within 30 days.
- **Disclosure:** coordinated through the advisory after a fixed version is published.

**In scope:**
- XSS or unsafe URL handling in components that render consumer or LLM-provided content.
- Supply-chain issues in the published package (dependencies, the vendored Zag.js code, the release workflow).
