import OpenAI from "openai";

export const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY!,
});

// 최신 GPT-4o 모델 사용
export const GPT_MODEL = "gpt-4o";

export async function generateText(prompt: string, systemPrompt?: string) {
  const messages: any[] = [];

  if (systemPrompt) {
    messages.push({
      role: "system",
      content: systemPrompt,
    });
  }

  messages.push({
    role: "user",
    content: prompt,
  });

  const completion = await openai.chat.completions.create({
    model: GPT_MODEL,
    messages,
    temperature: 0.7,
    max_tokens: 4096,
  });

  const text = completion.choices[0]?.message?.content || "";
  const usage = completion.usage || { prompt_tokens: 0, completion_tokens: 0, total_tokens: 0 };

  return {
    text,
    usage: {
      input_tokens: usage.prompt_tokens,
      output_tokens: usage.completion_tokens,
      total_tokens: usage.total_tokens,
    },
  };
}

export async function generateTextStream(prompt: string, systemPrompt?: string) {
  const messages: any[] = [];

  if (systemPrompt) {
    messages.push({
      role: "system",
      content: systemPrompt,
    });
  }

  messages.push({
    role: "user",
    content: prompt,
  });

  const stream = await openai.chat.completions.create({
    model: GPT_MODEL,
    messages,
    temperature: 0.7,
    max_tokens: 4096,
    stream: true,
  });

  return stream;
}
