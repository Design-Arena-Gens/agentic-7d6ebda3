import { NextRequest, NextResponse } from 'next/server';
import OpenAI from 'openai';

const getOpenAI = () => {
  return new OpenAI({
    apiKey: process.env.OPENAI_API_KEY || '',
  });
};

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const image = formData.get('image') as File;

    if (!image) {
      return NextResponse.json({ error: 'No image provided' }, { status: 400 });
    }

    // Convert image to base64
    const bytes = await image.arrayBuffer();
    const buffer = Buffer.from(bytes);
    const base64Image = buffer.toString('base64');
    const mimeType = image.type;

    const openai = getOpenAI();

    // Analyze the image using GPT-4 Vision
    const response = await openai.chat.completions.create({
      model: 'gpt-4o',
      messages: [
        {
          role: 'user',
          content: [
            {
              type: 'text',
              text: `Analyze this movie scene image in extreme detail. Identify:
1. ALL key subjects present (people, objects, vehicles, animals, etc.)
2. The environment and setting
3. Lighting conditions and color palette
4. Key visual characteristics of each subject (clothing, appearance, features, colors, textures)
5. Spatial relationships and positioning
6. Mood and atmosphere
7. Any notable foreground and background elements

Be extremely specific about every detail - clothing colors, patterns, textures, facial features, object characteristics, environmental details. This analysis will be used to generate 9 different camera shots of the exact same subjects in the exact same scene, so consistency is critical.

Format your response as a detailed, structured analysis.`,
            },
            {
              type: 'image_url',
              image_url: {
                url: `data:${mimeType};base64,${base64Image}`,
              },
            },
          ],
        },
      ],
      max_tokens: 1500,
    });

    const analysis = response.choices[0].message.content;

    return NextResponse.json({ analysis });
  } catch (error) {
    console.error('Error analyzing image:', error);
    return NextResponse.json(
      { error: 'Failed to analyze image' },
      { status: 500 }
    );
  }
}
