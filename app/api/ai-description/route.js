import { GoogleGenerativeAI } from "@google/generative-ai";

export async function POST(req) {
  try {
    const { title } = await req.json();

    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

    const model = genAI.getGenerativeModel({
      model: "gemini-3-flash-preview",
    });

    const prompt = `Write a short SEO friendly blog description for this title: ${title}`;

    const result = await model.generateContent(prompt);

    const response = await result.response;

    const text = response.text();

    return Response.json({ description: text });

  } catch (error) {
    console.log("AI ERROR:", error);
    return Response.json({ description: "AI generation failed" });
  }
}