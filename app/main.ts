import fs from "node:fs";
import OpenAI from "openai";

async function main() {
  const [, , flag, prompt] = process.argv;
  const apiKey = process.env.OPENROUTER_API_KEY;
  const baseURL =
    process.env.OPENROUTER_BASE_URL ?? "https://openrouter.ai/api/v1";

  if (!apiKey) {
    throw new Error("OPENROUTER_API_KEY is not set");
  }
  if (flag !== "-p" || !prompt) {
    throw new Error("error: -p flag is required");
  }

  const client = new OpenAI({
    apiKey: apiKey,
    baseURL: baseURL,
  });

  const response = await client.chat.completions.create({
    model: "anthropic/claude-haiku-4.5",
    messages: [{ role: "user", content: prompt }],
    max_tokens: 4096,
    tools: [
      {
        type: "function",
        function: {
          name: "Read",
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
      },
    ],
  });

  if (!response.choices || response.choices.length === 0) {
    throw new Error("no choices in response");
  }

  console.error("Logs from your program will appear here!");

  const choice = response.choices[0];

  if (choice.finish_reason === "tool_calls" && choice.message.tool_calls) {
    const messages: OpenAI.ChatCompletionMessageParam[] = [
      { role: "user", content: prompt },
      choice.message,
    ];

    for (const toolCall of choice.message.tool_calls) {
      if (toolCall.type === "function" && toolCall.function.name === "Read") {
        const { file_path } = JSON.parse(toolCall.function.arguments);
        const content = fs.readFileSync(file_path, "utf-8");
        messages.push({
          role: "tool",
          tool_call_id: toolCall.id,
          content: content,
        });
      }
    }

    const followUp = await client.chat.completions.create({
      model: "anthropic/claude-haiku-4.5",
      messages,
      max_tokens: 4096,
      tools: [
        {
          type: "function",
          function: {
            name: "Read",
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
        },
      ],
    });

    console.log(followUp.choices[0].message.content);
  } else {
    console.log(choice.message.content);
  }
}

main();
