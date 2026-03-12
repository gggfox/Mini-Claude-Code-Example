import type OpenAI from "openai";

export const TOOL_NAMES = {
  READ: "Read",
  WRITE: "Write",
  BASH: "Bash",
  WEBFETCH: "WebFetch",
} as const;

const BASH_TOOL: OpenAI.ChatCompletionTool = {
  type: "function",
  function: {
    name: TOOL_NAMES.BASH,
    description: "Execute a shell command",
    parameters: {
      type: "object",
      required: ["command"],
      properties: {
        command: {
          type: "string",
          description: "The command to execute",
        },
      },
    },
  },
};

const READ_TOOL: OpenAI.ChatCompletionTool = {
  type: "function",
  function: {
    name: TOOL_NAMES.READ,
    description: "Read and return the contents of a file",
    parameters: {
      type: "object",
      properties: {
        file_path: {
          type: "string",
          description: "The path to the file to read",
        },
      },
      required: ["file_path"],
    },
  },
};

const WRITE_TOOL: OpenAI.ChatCompletionTool = {
  type: "function",
  function: {
    name: TOOL_NAMES.WRITE,
    description: "Write content to a file",
    parameters: {
      type: "object",
      required: ["file_path", "content"],
      properties: {
        file_path: {
          type: "string",
          description: "The path to the file to write to",
        },
        content: {
          type: "string",
          description: "The content to write to the file",
        },
      },
    },
  },
};

const WEBFETCH_TOOL: OpenAI.ChatCompletionTool = {
  type: "function",
  function: {
    name: TOOL_NAMES.WEBFETCH,
    description:
      "Fetch a URL and return its content. Useful for looking up documentation, APIs, or any web resource.",
    parameters: {
      type: "object",
      required: ["url"],
      properties: {
        url: {
          type: "string",
          description: "The URL to fetch",
        },
        max_length: {
          type: "integer",
          description:
            "Maximum number of characters to return. The response body is truncated to this length if provided.",
        },
      },
    },
  },
};

export const tools: OpenAI.ChatCompletionTool[] = [
  BASH_TOOL,
  READ_TOOL,
  WRITE_TOOL,
  WEBFETCH_TOOL,
];
