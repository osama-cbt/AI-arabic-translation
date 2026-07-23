import { NextRequest, NextResponse } from "next/server";
import { GoogleGenAI } from "@google/genai";
import pdfParse from "pdf-parse";
import mammoth from "mammoth";

// Polyfill for Netlify Serverless environment (fixes DOMMatrix is not defined error)
if (typeof global !== "undefined" && typeof global.DOMMatrix === "undefined") {
  (global as any).DOMMatrix = class DOMMatrix {};
}

// Initialize Gemini client
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
});

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const files = formData.getAll("files") as File[];

    if (!files || files.length === 0) {
      return NextResponse.json({ error: "No files uploaded" }, { status: 400 });
    }

    const file = files[0];
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    
    let extractedText = "";

    // Parse the file based on its type
    if (file.type === "application/pdf" || file.name.endsWith(".pdf")) {
      const data = await pdfParse(buffer);
      extractedText = data.text;
    } else if (
      file.type === "application/vnd.openxmlformats-officedocument.wordprocessingml.document" || 
      file.name.endsWith(".docx")
    ) {
      const result = await mammoth.extractRawText({ buffer });
      extractedText = result.value;
    } else if (file.type === "text/plain" || file.name.endsWith(".txt")) {
      extractedText = buffer.toString("utf-8");
    } else {
      return NextResponse.json({ error: "Unsupported file type" }, { status: 400 });
    }

    if (!extractedText || !extractedText.trim()) {
      return NextResponse.json({ error: "No text could be extracted from the document" }, { status: 400 });
    }

    // Call Gemini API for translation
    // We limit the text length for safety in this basic implementation
    const textToTranslate = extractedText.substring(0, 4000); 

    const response = await ai.models.generateContent({
      model: "gemini-flash-lite-latest",
      contents: "You are an enterprise document translator. Translate the following text into professional Modern Standard Arabic. Preserve paragraphs, bullet points, and the general structure of the text as best as you can.\n\nText to translate:\n" + textToTranslate,
      config: {
        temperature: 0.3,
      }
    });

    const translatedText = response.text || "";

    return NextResponse.json({
      message: "Translation successful",
      originalName: file.name,
      translatedText: translatedText
    }, { status: 200 });

  } catch (error: any) {
    console.error("Translate Error:", error);
    return NextResponse.json(
      { error: error.message || "Internal Server Error" },
      { status: 500 }
    );
  }
}
