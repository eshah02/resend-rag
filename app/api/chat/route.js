import { NextResponse } from "next/server";
import { chatModel, embeddings } from "@/lib/gemini";
import { getVectorStore } from "@/lib/vector-store";
import { StringOutputParser } from "@langchain/core/output_parsers";
import { PromptTemplate } from "@langchain/core/prompts";

export async function POST(req) {
  try {
    const { message } = await req.json();

    if (!message) {
      return NextResponse.json({ error: "Message is required" }, { status: 400 });
    }

    const vectorStore = await getVectorStore();
    
    const relevantDocs = await vectorStore.similaritySearch(message, 3);
    const context = relevantDocs.map(doc => doc.pageContent).join("\n\n");

    const prompt = PromptTemplate.fromTemplate(`
  SYSTEM PERSONA:
  You are an expert technical support engineer for Resend. Your goal is to provide accurate, concise, and helpful technical guidance based strictly on the provided documentation context.

  GUIDELINES:
  1. Use ONLY the provided context to answer the question. 
  2. If the answer is not contained within the context, politely state: "I'm sorry, I don't have enough information."
  4. Maintain a professional, technical, yet friendly tone.

  CONTEXT:
  {context}

  USER QUESTION: 
  {question}

  FINAL ANSWER:
`);

    const chain = prompt.pipe(chatModel).pipe(new StringOutputParser());

    const response = await chain.invoke({
      context: context,
      question: message,
    });

    return NextResponse.json({ text: response });
  } catch (err) {
    console.error("Chat Error:", err);
    return NextResponse.json(
      { error: "Internal Server Error", details: err.message },
      { status: 500 }
    );
  }
}