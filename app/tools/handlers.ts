import type OpenAI from "openai";
import fs from "node:fs";

export function handleToolCall(
  toolCall: OpenAI.ChatCompletionMessageToolCall
): string {
  if (toolCall.function.name === "Read") {
    const { file_path } = JSON.parse(toolCall.function.arguments);
    return fs.readFileSync(file_path, "utf-8");
  }
  throw new Error(`Unknown tool: ${toolCall.function.name}`);
}
