# Project Ideas

## New Tools

- [ ] **ListDirectory** — List files/folders in a directory with tree-style output or glob filtering, instead of relying on `Bash` with `ls`.
- [ ] **Search / Grep** — Search file contents by regex or string. Controls output formatting and avoids shelling out to `grep`/`rg`.
- [ ] **Patch / StrReplace** — Surgical string replacements instead of rewriting entire files with `Write`. Far more token-efficient for small edits.
- [ ] **WebFetch** — Fetch a URL and return its content. Useful for looking up docs, APIs, etc.

## UX / CLI Improvements

- [ ] **Interactive / REPL mode** — Conversational loop where the user can keep chatting instead of a single `-p` prompt. Use `readline` or a library like `inquirer`.
- [ ] **Streaming responses** — Use the OpenAI streaming API (`stream: true`) to print tokens as they arrive instead of waiting for the full response.
- [ ] **Colored / formatted output** — Colorize tool calls, errors, and assistant responses (e.g. with `chalk`). Show tool invocations distinctly so the user can follow along.
- [ ] **Spinner / progress indicator** — Show a spinner while waiting for the API response (e.g. with `ora`).

## Safety & Robustness

- [ ] **User confirmation for destructive actions** — Before writing files or running bash commands, prompt the user for `y/n` approval.
- [ ] **Sandboxed bash execution** — Restrict what `Bash` can run (block dangerous commands, limit to working directory, deny network access, or run inside Docker).
- [ ] **Bash output limits** — Truncate very long stdout/stderr to avoid blowing up context windows.
- [ ] **Working directory awareness** — Pass a `--cwd` flag or default to `process.cwd()`, and resolve all file paths relative to it.

## Context & Memory

- [ ] **Conversation history persistence** — Save conversations to a JSON file so the user can resume later (`--continue` or `--session <id>`).
- [ ] **Automatic context gathering** — On startup, read key files (`README.md`, `package.json`, directory tree) and inject them into the system prompt.
- [ ] **Token counting & budget** — Track token usage per turn and total. Warn when approaching limits. Optionally support a `--max-cost` flag.

## Agent Capabilities

- [ ] **Multi-step planning** — Add a `Think` / `Plan` tool the model can use to reason through a task before acting.
- [ ] **Git tools** — `GitStatus`, `GitDiff`, `GitCommit`, etc. Let the agent understand version control context and make commits.
- [ ] **Error recovery loop** — When a Bash command fails, automatically feed the error back and let the model retry instead of wasting an iteration.
- [ ] **Parallel tool calls** — Execute multiple tool calls returned in a single response with `Promise.all` for faster turnaround.

## MCP (Model Context Protocol) Support

- [ ] **MCP client transport layer** — Spawn MCP server processes and communicate via JSON-RPC over stdio using the `@modelcontextprotocol/sdk` package.
- [ ] **Dynamic tool discovery** — On startup, connect to configured MCP servers, call `tools/list`, and merge discovered tools into the tool registry alongside built-in tools.
- [ ] **MCP config file** — A `mcp.json` that defines which MCP servers to connect to (command, args, env), similar to how Cursor and Claude Desktop configure them.
- [ ] **Tool routing** — Update `handleToolCall` to route calls to either a built-in handler or the appropriate MCP server based on tool name/namespace.
- [ ] **Playwriter MCP** — Connect to the Playwriter MCP server for browser automation, web scraping, and UI testing directly from the agent.

## Architecture / Code Quality

- [ ] **Zod validation for tool arguments** — Define schemas with Zod instead of manual `typeof` checks. Keeps things DRY and type-safe.
- [ ] **Plugin system** — Make tools pluggable: each tool is a file that exports a definition + handler. Auto-discover at startup.
- [ ] **Logging** — Add structured logging (e.g. with `pino`) to trace conversations, tool calls, and errors.
- [ ] **Tests** — Unit tests for tool handlers and integration tests that mock the API to verify the agentic loop.
