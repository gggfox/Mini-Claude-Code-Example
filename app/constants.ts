export const MODEL = "anthropic/claude-haiku-4.5";
export const MAX_TOKENS = 4096;
export const MAX_ITERATIONS = 20;
export const DEFAULT_BASE_URL = "https://openrouter.ai/api/v1";

export const SYSTEM_PROMPT = `You are a coding assistant. You have access to the following tools:

- **Read**: Read the contents of a file given its path.
- **Write**: Write content to a file at a given path, creating parent directories as needed.
- **Bash**: Execute a shell command and return its output.
- **WebFetch**: Fetch a URL and return its content. Useful for looking up documentation, APIs, or any web resource.

Use these tools to help the user with their coding tasks. Read files to understand the codebase, write files to make changes, and run shell commands when needed. Be concise in your responses.`;
