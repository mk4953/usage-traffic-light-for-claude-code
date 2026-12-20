# Usage Traffic Light for Claude Code

**Never hit your Claude limit by surprise.** See how much you have used, right in the VS Code status bar.

![Demo: the status bar goes from green to yellow to red as the limit fills up](images/demo.gif)

## One look is enough

| You see | It means |
| --- | --- |
| ![Green status](images/status-green.png) | **Plenty left.** Keep coding. |
| ![Yellow status](images/status-yellow.png) | **Close to the limit.** You have used 75% or more. |
| ![Red status](images/status-red.png) | **Limit reached.** Hover to see when it resets. |

## What you get

- **Both limits at once:** your 5-hour limit and your weekly limit for all models
- **Reset times:** hover over the status to see when you can continue
- **Always up to date:** refreshes every 5 minutes, or when you click it
- **No setup:** install it, and it finds Claude Code by itself
- **Costs nothing to run:** checking your usage does not spend any tokens

## Get started

1. Install [Claude Code](https://code.claude.com) and sign in with your Claude subscription. The official Claude Code extension for VS Code works too.
2. Install this extension.
3. Look at the bottom right of VS Code.

Plan limits are not available with an API key.

## Your data stays yours

The extension runs Claude Code's own `/usage` command on your computer. It does not read your login and does not collect any data. The [source code](https://github.com/mk4953/usage-traffic-light-for-claude-code) is open for everyone to read.

## Settings

| Setting | What it does |
| --- | --- |
| `claudeUsageStatus.claudePath` | Full path to the Claude Code program. Only needed if it is not found automatically. |

---

This is an unofficial extension. It is not made or endorsed by Anthropic.
