import type OpenAI from "openai";
import fs from "node:fs";
import path from "node:path";
import { TOOL_NAMES } from "./definitions.ts";
import { execSync } from "node:child_process";

type ToolHandler = (args: Record<string, unknown>) => string;

const handlers: Record<string, ToolHandler> = {
  [TOOL_NAMES.READ]: (args) => {
    const { file_path } = args;
    if (typeof file_path !== "string") {
      throw new TypeError("file_path must be a string");
    }
    return fs.readFileSync(file_path, "utf-8");
  },

  [TOOL_NAMES.WRITE]: (args) => {
    const { file_path, content } = args;
    if (typeof file_path !== "string") {
      throw new TypeError("file_path must be a string");
    }
    if (typeof content !== "string") {
      throw new TypeError("content must be a string");
    }
    fs.mkdirSync(path.dirname(file_path), { recursive: true });
    fs.writeFileSync(file_path, content);
    return `Successfully wrote to ${file_path}`;
  },

  [TOOL_NAMES.BASH]: (args) => {
    const { command } = args;
    if (typeof command !== "string") {
      throw new TypeError("command must be a string");
    }
    return execSync(command, {
      encoding: "utf-8",
      timeout: 30_000,
      stdio: "pipe",
    });
  },
};

export function handleToolCall(
  toolCall: OpenAI.ChatCompletionMessageToolCall
): string {
  if (toolCall.type !== "function") {
    return `Error: Unsupported tool call type "${toolCall.type}"`;
  }

  const handler = handlers[toolCall.function.name];
  if (!handler) {
    return `Error: Unknown tool "${toolCall.function.name}"`;
  }

  try {
    const args = JSON.parse(toolCall.function.arguments);
    return handler(args);
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);

    if (error && typeof error === "object" && "stderr" in error) {
      const stderr = String((error as { stderr: unknown }).stderr);
      if (stderr) return `Error: ${message}\nStderr: ${stderr}`;
    }

    return `Error: ${message}`;
  }
}
