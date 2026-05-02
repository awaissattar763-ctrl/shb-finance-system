import { NextRequest, NextResponse } from 'next/server';
import Groq from 'groq-sdk';

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

export async function POST(req: NextRequest) {
  try {
    const { messages, context } = await req.json();

    const systemPrompt = `You are FinanceGPT, an expert AI financial assistant for SHB FinancePro — a professional business management system used by Pakistani businesses.

Current Business Context:
${JSON.stringify(context, null, 2)}

Your role:
- Analyze financial data and provide actionable insights
- Help with invoice management, credit tracking, cash flow analysis
- Provide advice on business finances, tax planning (Pakistani context), and growth strategies
- Answer questions about the business data provided
- Be concise, professional, and data-driven
- Format numbers with PKR currency symbol (₨)
- Use bullet points for lists, be direct and helpful
- If asked about data you don't have, say so clearly

Always be helpful, accurate, and professional. Respond in the same language the user uses (English or Urdu).`;

    const completion = await groq.chat.completions.create({
      model: 'llama-3.3-70b-versatile',
      messages: [
        { role: 'system', content: systemPrompt },
        ...messages
      ],
      max_tokens: 1024,
      temperature: 0.7,
      stream: false,
    });

    return NextResponse.json({
      message: completion.choices[0]?.message?.content || 'Sorry, I could not generate a response.',
      usage: completion.usage,
    });

  } catch (error: any) {
    console.error('Groq API Error:', error);
    if (error?.status === 401) {
      return NextResponse.json({ error: 'Invalid Groq API key. Please check your .env.local file.' }, { status: 401 });
    }
    return NextResponse.json({ error: 'AI service temporarily unavailable.' }, { status: 500 });
  }
}
