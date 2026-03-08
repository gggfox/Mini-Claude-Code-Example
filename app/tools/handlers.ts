import type OpenAI from "openai";
import fs from "node:fs";
import { TOOL_NAMES } from "./definitions.ts";
import { execSync } from "node:child_process";

export function handleToolCall(
  toolCall: OpenAI.ChatCompletionMessageToolCall
): string {
  let content = undefined as string | undefined;
  content ??= handleReadToolCall(toolCall);
  content ??= handleWriteToolCall(toolCall);
  content ??= handleBashToolCall(toolCall);

  if (content === undefined) {
    throw new Error(`Unknown tool: ${toolCall.function.name}`);
  }

  return content;
}

function handleReadToolCall(
  toolCall: OpenAI.ChatCompletionMessageToolCall
): string | undefined {
  if (toolCall.function.name === TOOL_NAMES.READ) {
    const { file_path } = JSON.parse(toolCall.function.arguments);
    return fs.readFileSync(file_path, "utf-8");
  }
  return undefined;
}

function handleWriteToolCall(
  toolCall: OpenAI.ChatCompletionMessageToolCall
): string | undefined {
  if (toolCall.function.name === TOOL_NAMES.WRITE) {
    const { file_path, content } = JSON.parse(toolCall.function.arguments);
    fs.writeFileSync(file_path, content);
    return content;
  }
  return undefined;
}

function handleBashToolCall(
  toolCall: OpenAI.ChatCompletionMessageToolCall
): string | undefined {
  if (toolCall.function.name === TOOL_NAMES.BASH) {
    const { command } = JSON.parse(toolCall.function.arguments);
    return execSync(command).toString();
  }
  return undefined;
}
