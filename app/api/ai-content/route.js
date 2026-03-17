import { GoogleGenerativeAI } from "@google/generative-ai";

export async function POST(req) {
  try {
    const { title } = await req.json();

    if (!title) {
      return Response.json({ error: "Title is required" }, { status: 400 });
    }

    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    
    // Using gemini-1.5-flash for fast and reliable content generation
    const model = genAI.getGenerativeModel({
      model: "gemini-3-flash-preview",
    });

    const prompt = `
      You are an expert blog writer. Write a detailed, engaging, and SEO-friendly blog post content for the title: "${title}".
      
      Strict Requirements:
      1. Return ONLY the HTML body content.
      2. Use <h2> for subheadings, <p> for paragraphs, and <ul>/<li> for lists.
      3. Do NOT include <html>, <body>, or <head> tags.
      4. Do NOT include markdown code blocks like \`\`\`html.
      5. Make sure the content is at least 300-500 words.
    `;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    let text = response.text();

    // Cleaning the response (just in case AI includes markdown backticks)
    text = text.replace(/```html/g, "").replace(/```/g, "").trim();

    return Response.json({ content: text });

  } catch (error) {
    console.error("AI ERROR:", error);
    return Response.json({ error: "AI Content Generation Failed" }, { status: 500 });
  }
}