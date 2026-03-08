import OpenAI from "openai";
import { DEFAULT_BASE_URL } from "./constants.ts";

export function createClient(): OpenAI {
  const apiKey = process.env.OPENROUTER_API_KEY;
  if (!apiKey) throw new Error("OPENROUTER_API_KEY is not set");

  return new OpenAI({
    apiKey,
    baseURL: process.env.OPENROUTER_BASE_URL ?? DEFAULT_BASE_URL,
  });
}
