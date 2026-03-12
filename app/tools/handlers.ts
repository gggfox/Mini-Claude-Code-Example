import type OpenAI from "openai";
import fs from "node:fs";
import path from "node:path";
import { TOOL_NAMES } from "./definitions.ts";
import { execSync } from "node:child_process";

type ToolHandler = (args: Record<string, unknown>) => string | Promise<string>;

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

  [TOOL_NAMES.WEBFETCH]: async (args) => {
    const { url, max_length } = args;
    if (typeof url !== "string") {
      throw new TypeError("url must be a string");
    }

    const response = await fetch(url, {
      signal: AbortSignal.timeout(30_000),
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status} ${response.statusText}`);
    }

    let body = await response.text();
    if (typeof max_length === "number" && body.length > max_length) {
      body = body.slice(0, max_length) + "\n... [truncated]";
    }
    return body;
  },
};

export async function handleToolCall(
  toolCall: OpenAI.ChatCompletionMessageToolCall
): Promise<string> {
  if (toolCall.type !== "function") {
    return `Error: Unsupported tool call type "${toolCall.type}"`;
  }

  const handler = handlers[toolCall.function.name];
  if (!handler) {
    return `Error: Unknown tool "${toolCall.function.name}"`;
  }

  try {
    const args = JSON.parse(toolCall.function.arguments);
    return await handler(args);
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);

    if (error && typeof error === "object" && "stderr" in error) {
      const stderr = String((error as { stderr: unknown }).stderr);
      if (stderr) return `Error: ${message}\nStderr: ${stderr}`;
    }

    return `Error: ${message}`;
  }
}
