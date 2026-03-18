import { NextRequest, NextResponse } from "next/server";
import OpenAI from "openai";

const openai = new OpenAI({
  baseURL: "https://api.deepseek.com/v1",
  apiKey: process.env.DEEPSEEK_API_KEY || "sk-48987c1a1dc246ecb1b52a01647e8b16",
});

export async function POST(req: NextRequest) {
  try {
    const { code, language } = await req.json();

    const completion = await openai.chat.completions.create({
      model: "deepseek-chat",
      messages: [
        { role: "system", content: `You are a code reviewer. Analyze ${language} code and provide feedback in JSON format with keys: 
- issues: array of {severity: "error"|"warning"|"info", line: number, message: string}
- suggestions: array of strings (improvement tips)
- score: number (0-100 overall code quality)

Focus on: bugs, security issues, code smells, best practices, performance.` },
        { role: "user", content: `Review this ${language} code:\n\n${code}` }
      ],
      temperature: 0.3,
      max_tokens: 1500,
    });

    let review;
    try {
      const content = completion.choices[0]?.message?.content || "";
      const jsonMatch = content.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        review = JSON.parse(jsonMatch[0]);
      } else {
        throw new Error("No JSON found");
      }
    } catch {
      review = {
        issues: [],
        suggestions: ["Could not parse detailed review"],
        score: 70
      };
    }

    return NextResponse.json({ review });
  } catch (error: any) {
    console.error("Review error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
