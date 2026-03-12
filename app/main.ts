import { createClient } from "./client.ts";
import { tools } from "./tools/definitions.ts";
import { handleToolCall } from "./tools/handlers.ts";
import {
  MODEL,
  MAX_TOKENS,
  MAX_ITERATIONS,
  SYSTEM_PROMPT,
} from "./constants.ts";
import type OpenAI from "openai";

async function main() {
  const [, , flag, prompt] = process.argv;
  if (flag !== "-p" || !prompt) {
    throw new Error("error: -p flag is required");
  }

  const client = createClient();
  const messages: OpenAI.ChatCompletionMessageParam[] = [
    { role: "system", content: SYSTEM_PROMPT },
    { role: "user", content: prompt },
  ];

  for (let i = 0; i < MAX_ITERATIONS; i++) {
    const response = await client.chat.completions.create({
      model: MODEL,
      messages,
      max_tokens: MAX_TOKENS,
      tools,
    });

    const choice = response.choices[0];
    if (!choice) throw new Error("no choices in response");

    messages.push(choice.message);

    if (choice.finish_reason !== "tool_calls" || !choice.message.tool_calls) {
      console.log(choice.message.content);
      return;
    }

    for (const toolCall of choice.message.tool_calls) {
      const content = await handleToolCall(toolCall);
      messages.push({ role: "tool", tool_call_id: toolCall.id, content });
    }
  }

  console.error(`Warning: reached max iterations (${MAX_ITERATIONS})`);
}

try {
  await main();
  process.exit(0);
} catch (error) {
  console.error(error);
  process.exit(1);
}
