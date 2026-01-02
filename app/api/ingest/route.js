import { NextResponse } from "next/server";
import { scrapePage } from "@/lib/scraper";
import { RecursiveCharacterTextSplitter } from "@langchain/textsplitters";
import { PineconeStore } from "@langchain/pinecone";
import { Pinecone } from "@pinecone-database/pinecone";
import { GoogleGenerativeAIEmbeddings } from "@langchain/google-genai";
import axios from "axios";

export async function GET(req) {
  try {
    const sitemapRes = await axios.get("https://resend.com/sitemap.xml");
    const urls = [...sitemapRes.data.matchAll(/<loc>(.*?)<\/loc>/g)]
      .map((m) => m[1])
      .slice(0, 10);

    if (!urls.length) return NextResponse.json({ error: "No URLs found" }, { status: 500 });

    const pinecone = new Pinecone({ apiKey: process.env.PINECONE_API_KEY });
    const index = pinecone.index(process.env.PINECONE_INDEX);
    
    const embeddings = new GoogleGenerativeAIEmbeddings({
      apiKey: process.env.GEMINI_API_KEY,
      model: "text-embedding-004",
    });

    const splitter = new RecursiveCharacterTextSplitter({ chunkSize: 1000, chunkOverlap: 200 });
    const allDocs = [];

    for (const url of urls) {
      const text = await scrapePage(url);
      if (!text) continue;

      const chunks = await splitter.splitText(text);
      const docs = chunks.map(chunk => ({
        pageContent: chunk,
        metadata: { url, source: "resend-docs" }
      }));
      
      allDocs.push(...docs);
      console.log(`Prepared ${chunks.length} chunks from: ${url}`);
    }

    if (allDocs.length > 0) {
      const store = new PineconeStore(embeddings, { pineconeIndex: index });
      await store.addDocuments(allDocs);
    }

    return NextResponse.json({
      success: true,
      pagesIngested: urls.length,
      totalChunks: allDocs.length,
    });
  } catch (err) {
    console.error("Ingest error:", err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}