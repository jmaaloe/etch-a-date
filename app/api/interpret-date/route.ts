import { NextRequest, NextResponse } from "next/server";
import OpenAI from "openai";

// Initialize OpenAI
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

// Alternative: Gemini setup
// import { GoogleGenerativeAI } from '@google/generative-ai';
// const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);

export async function POST(request: NextRequest) {
  try {
    const { image } = await request.json();

    // Remove data URL prefix if present
    const base64Image = image.replace(/^data:image\/\w+;base64,/, "");

    // ============================================
    // OPTION 1: OpenAI GPT-4 Vision
    // ============================================
    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        {
          role: "user",
          content: [
            {
              type: "text",
              text: `You are analyzing a drawing from an Etch A Sketch toy. The user has attempted to draw a date in the format YYYY-MM-DD (or similar formats like MM/DD/YYYY, DD-MM-YYYY, etc.).

Please analyze this crude drawing and:
1. Identify what numbers/digits you can see
2. Determine the most likely date format
2.1. The year is very likely to be a four-digit number in the range 1970-2030
2.2. The digits are likely connected with a running line between them. A single horisontal line usually means to separate DD, MM or YYYY
3. Return ONLY the interpreted date in DD-MM-YYYY format

If you cannot confidently read the date, make your best guess based on what shapes you see. Remember, this is from an Etch A Sketch, so the quality will be poor!

Respond with ONLY the date in this JSON format:
{
  "date": "DD-MM-YYYY",
  "confidence": "high|medium|low",
  "interpretation": "brief explanation of what you saw"
}`,
            },
            {
              type: "image_url",
              image_url: {
                url: `data:image/png;base64,${base64Image}`,
              },
            },
          ],
        },
      ],
      max_tokens: 300,
    });

    const content = response.choices[0].message.content || "";

    // Try to parse JSON response
    try {
      const jsonMatch = content.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0]);
        return NextResponse.json(parsed);
      }
    } catch (e) {
      // Fallback: try to extract date from text
      const dateMatch = content.match(/\d{4}-\d{2}-\d{2}/);
      return NextResponse.json({
        date: dateMatch ? dateMatch[0] : "Unable to interpret",
        confidence: "low",
        interpretation: content,
      });
    }

    return NextResponse.json({
      date: "Unable to interpret",
      confidence: "none",
      interpretation: content,
    });
  } catch (error: any) {
    console.error("Error:", error);
    return NextResponse.json(
      {
        error: "Failed to interpret date",
        details: error.message,
      },
      { status: 500 },
    );
  }
}
