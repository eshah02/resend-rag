import { ChatGoogleGenerativeAI, GoogleGenerativeAIEmbeddings } from "@langchain/google-genai";

const apiKey = process.env["GEMINI_API_KEY"];

if (!apiKey) {
  throw new Error("GEMINI_API_KEY is not defined in .env.local environment variables.");
}

export const chatModel = new ChatGoogleGenerativeAI({
  apiKey,
  model: "gemini-2.5-flash",
});

export const embeddings = new GoogleGenerativeAIEmbeddings({
  apiKey,
  model: "text-embedding-004",
});