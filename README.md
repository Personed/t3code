# Workspace for coding agents

**Unofficial fork based on the T3 Code source code.** This checkout lives at [Personed/t3code](https://github.com/Personed/t3code). The upstream project is [pingdotgg/t3code](https://github.com/pingdotgg/t3code).

Run a local server for your coding agents and pick up the same threads from desktop, a browser, or a phone. The server connects to agent providers installed on its host, including Codex, Claude Code, and compatible ACP agents.

[Run this fork](#run-this-fork) · [User guide](docs/user/README.md) · [Architecture](docs/internals/01_architecture.md)

## Run this fork

Install Git and [Vite+](https://viteplus.dev/guide/). The project pins its Node and package-manager versions in [package.json](package.json).

```sh
git clone https://github.com/Personed/t3code.git
cd t3code
vp i
vp run dev
```

Open the pairing URL printed by the development runner. On Windows, see the [first-checkout instructions](docs/operations/00_development.md#first-checkout) for Git long paths. The [development runbook](docs/operations/00_development.md) also covers the desktop target, separate servers, and local state.

## Use the workspace

| Task                                 | Guide                                                   |
| ------------------------------------ | ------------------------------------------------------- |
| Connect Codex or Claude Code         | [Provider setup](docs/user/install.md#providers)        |
| Connect another ACP agent            | [ACP providers](docs/user/providers-acp.md)             |
| Work from another device             | [Remote access](docs/user/remote-access.md)             |
| Review changes in a worktree         | [Source control](docs/user/source-control.md)           |
| Set approval preferences             | [Permission modes](docs/user/permission-modes.md)       |
| Manage a project across repositories | [Multi-repo projects](docs/user/multi-repo-projects.md) |

The [documentation index](docs/README.md) covers troubleshooting, features and development. For the official desktop, mobile, and CLI distributions, use the [upstream download page](https://t3.codes/download).

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md) for the upstream contribution process and [development](docs/operations/00_development.md) for local verification.

## License and attribution

The source code uses the [MIT License](LICENSE). T3 Tools, Inc. maintains the upstream project. See the [trademark and branding policy](TRADEMARK.md) for the terms governing the upstream name, logos, and official distribution channels.
