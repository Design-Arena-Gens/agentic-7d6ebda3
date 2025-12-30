import { NextRequest, NextResponse } from 'next/server';
import OpenAI from 'openai';

const getOpenAI = () => {
  return new OpenAI({
    apiKey: process.env.OPENAI_API_KEY || '',
  });
};

const shotInstructions = {
  'Extreme Long Shot (ELS)': 'The subject(s) appear small within a vast, expansive environment. Show the full landscape or setting with the subject(s) occupying only a small portion of the frame. Emphasize scale and context. Wide, establishing perspective.',

  'Long Shot (LS)': 'The complete subject(s) or group visible from head to toe (for people) or top to bottom (for objects/vehicles). Full body/object in frame with some surrounding environment visible. Standard cinematic framing showing the whole subject.',

  'Medium Long Shot (American/3-4)': 'Frame from knees up (for people) or showing 3/4 of the object/vehicle. Classic American shot showing most of the subject with slight cropping at the bottom. More intimate than a long shot but still showing significant body/object detail.',

  'Medium Shot (MS)': 'Frame from the waist up (for people) or the central core/middle section (for objects). Focus on interaction and action. This is the conversational distance shot. Shows upper body detail and gestures.',

  'Medium Close-Up (MCU)': 'Frame from chest up (for people) or the upper portion (for objects). More intimate framing that captures facial expressions and upper body. Personal space shot showing emotional detail.',

  'Close-Up (CU)': 'Tight framing on the face(s) or the "front" of the object. Fill the frame with the subject\'s face or the most important part of the object. Capture detailed expressions and features. Emotional intensity.',

  'Extreme Close-Up (ECU)': 'Macro detail focusing intensely on a single key feature - eyes, hands, mouth, logo, texture, mechanical detail. Isolate one specific element. Abstract, detail-oriented, artistic framing.',

  'Low Angle Shot (Worm\'s Eye)': 'Camera positioned at ground level looking up at the subject(s). Creates an imposing, heroic, or powerful perspective. Subject appears larger, dominant, and authoritative. Dramatic upward angle.',

  'High Angle Shot (Bird\'s Eye)': 'Camera positioned high above looking down at the subject(s). Creates vulnerability, overview perspective. Can show spatial relationships and patterns. Dramatic downward angle from above.',
};

export async function POST(request: NextRequest) {
  try {
    const { analysis, shotType, shotIndex } = await request.json();

    if (!analysis || !shotType) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const instruction = shotInstructions[shotType as keyof typeof shotInstructions];

    const openai = getOpenAI();

    // Generate the specific shot using DALL-E 3
    const prompt = `Create a cinematic photograph for a contact sheet.

SHOT TYPE: ${shotType}
${instruction}

SCENE ANALYSIS AND SUBJECTS TO DEPICT:
${analysis}

CRITICAL REQUIREMENTS:
- Use EXACTLY the same subjects, clothing, colors, and details from the analysis
- Maintain consistent lighting and color palette as described
- Same environment and setting
- Professional cinematic photography quality
- Realistic depth of field (shallow DOF/bokeh for close-ups, deeper for wide shots)
- Film-like color grading and contrast
- High production value

This is shot ${shotIndex + 1} of 9 for a contact sheet. Maintain absolute visual consistency with the described scene.

Style: Professional cinema photography, film grain, cinematic color grading, dramatic lighting`;

    const imageResponse = await openai.images.generate({
      model: 'dall-e-3',
      prompt: prompt,
      n: 1,
      size: '1024x1024',
      quality: 'hd',
      style: 'natural',
    });

    const imageUrl = imageResponse.data?.[0]?.url;

    if (!imageUrl) {
      throw new Error('No image URL returned from DALL-E');
    }

    return NextResponse.json({
      description: instruction,
      imageUrl,
    });
  } catch (error) {
    console.error('Error generating image:', error);
    return NextResponse.json(
      { error: 'Failed to generate image' },
      { status: 500 }
    );
  }
}
