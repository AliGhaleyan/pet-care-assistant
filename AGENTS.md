# Pet Care Assistant

Read PROGRESS.md and the relevant PRD sections before changes. Explain work in Persian, including the purpose of unfamiliar Supabase steps. Agree on major product, architecture, deployment, or destructive changes with Ali first. Preserve main and the arena branch. Start fresh on develop. Do not reuse previous UI or implementation.

## Development

- Follow docs/ARCHITECTURE.md and docs/DATABASE.md. Keep features isolated, public DTOs minimal, and private keys server-only. Never commit credentials, addresses, private photos or production data.
- Use pnpm, strict TypeScript, lint, type checks, Vitest and Playwright as the application is scaffolded. Document commands actually run, results and gaps. Update PROGRESS.md at milestone boundaries and docs/DECISIONS.md when decisions change.
- Use local Supabase for development. Never point tests or preview deployments at production. Ask before remote migrations or a public launch.
- Project skills live in .agents/skills and .codex/skills. Use Graphify locally for code navigation when a graph exists. Use RTK explicitly for noisy commands when available. Caveman is opt-in. Review tool hooks before enabling them.
