# Nexus Agent Platform

Local-first AI workforce desktop application. This initial vertical slice includes a secure Electron shell, a statically exported Next.js command center, provider routing, permission-aware plans, approval gates, and local audit history.

## Requirements

- Node.js 22+
- npm 10+
- A supported model key supplied as an environment variable (OpenRouter is the default)

Do not put API keys in source code. Keys entered in a terminal only apply to that process; use your operating system's credential manager for production distribution.

## Development

```bash
npm ci
OPENROUTER_API_KEY=... npm run dev
```

## Build the Windows application

```bash
npm ci
npm run package:win
```

The portable executable is written to `apps/desktop/release/`. Windows code signing is intentionally not faked: set `CSC_LINK` and `CSC_KEY_PASSWORD` in a protected CI environment when a real signing certificate is available.

## Security model

The renderer has no Node.js access. A small, typed preload API is the only bridge to the main process. External navigation is denied by default. Agent plans separate reasoning from side effects, and actions marked `requiresApproval` must be approved before a connector may execute them. This milestone does not ship messaging connectors or claim autonomous external actions.
