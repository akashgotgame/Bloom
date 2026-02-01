import { NextRequest, NextResponse } from "next/server";

/**
 * Caption AI — POST /api/ai/caption
 * 
 * Generates captions and hashtags for content.
 * Uses OpenAI API if OPENAI_API_KEY is set,
 * otherwise falls back to template-based suggestions.
 */

interface CaptionRequest {
  filename?: string;
  title?: string;
  platforms?: string[];
  tone?: string; // e.g. "casual", "professional", "funny", "motivational"
}

const HASHTAG_CATEGORIES: Record<string, string[]> = {
  general: ["content", "creator", "viral", "trending", "fyp", "foryou", "explore"],
  fitness: ["fitness", "workout", "gym", "health", "fitnessmotivation", "exercise", "gains"],
  food: ["food", "foodie", "recipe", "cooking", "yummy", "homemade", "delicious"],
  travel: ["travel", "wanderlust", "adventure", "explore", "vacation", "travelgram"],
  tech: ["tech", "technology", "coding", "developer", "programming", "ai", "innovation"],
  beauty: ["beauty", "skincare", "makeup", "selfcare", "glam", "tutorial", "beautytips"],
  music: ["music", "musician", "song", "newmusic", "cover", "artist", "singing"],
  comedy: ["funny", "comedy", "humor", "lol", "meme", "jokes", "entertainment"],
  education: ["learn", "education", "tips", "howto", "tutorial", "knowledge", "study"],
  lifestyle: ["lifestyle", "daily", "vlog", "dayinmylife", "routine", "motivation", "mindset"],
};

export async function POST(req: NextRequest) {
  try {
    const body: CaptionRequest = await req.json();
    const { filename, title, platforms, tone } = body;

    const hasOpenAI = !!process.env.OPENAI_API_KEY;

    if (hasOpenAI) {
      return await generateWithOpenAI(title || filename || "video", platforms || [], tone);
    } else {
      return generateFallback(title || filename || "video", platforms || [], tone);
    }
  } catch (err) {
    console.error("Caption AI error:", err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Caption generation failed" },
      { status: 500 }
    );
  }
}

async function generateWithOpenAI(
  title: string,
  platforms: string[],
  tone?: string
) {
  const platformStr = platforms.length > 0
    ? platforms.map((p) => p.toLowerCase()).join(", ")
    : "YouTube Shorts, Instagram Reels, TikTok";

  const toneStr = tone || "casual and engaging";

  const prompt = `Generate a social media caption and hashtags for a video titled "${title}".

Target platforms: ${platformStr}
Tone: ${toneStr}

Requirements:
- Caption should be concise, engaging, and platform-appropriate
- Include a hook/opening line
- Include a call to action
- Generate 7-10 relevant hashtags
- Keep caption under 200 characters for short-form platforms

Respond in JSON format:
{
  "caption": "your caption here",
  "hashtags": ["tag1", "tag2", ...],
  "hook": "opening line suggestion"
}`;

  const response = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
    },
    body: JSON.stringify({
      model: "gpt-4o-mini",
      messages: [
        {
          role: "system",
          content:
            "You are a social media expert who creates viral captions. Always respond in valid JSON.",
        },
        { role: "user", content: prompt },
      ],
      temperature: 0.8,
      max_tokens: 500,
    }),
  });

  const data = await response.json();

  if (data.error) {
    throw new Error(data.error.message || "OpenAI API error");
  }

  const content = data.choices?.[0]?.message?.content;
  if (!content) {
    throw new Error("No response from OpenAI");
  }

  try {
    // Try to parse JSON from the response
    const jsonMatch = content.match(/\{[\s\S]*\}/);
    const parsed = JSON.parse(jsonMatch ? jsonMatch[0] : content);

    return NextResponse.json({
      caption: parsed.caption || "",
      hashtags: parsed.hashtags || [],
      hook: parsed.hook || "",
      source: "ai",
    });
  } catch {
    // If JSON parsing fails, return the raw text
    return NextResponse.json({
      caption: content,
      hashtags: [],
      hook: "",
      source: "ai",
    });
  }
}

function generateFallback(
  title: string,
  platforms: string[],
  tone?: string
) {
  // Detect category from title keywords
  const titleLower = title.toLowerCase();
  let category = "general";
  const categoryKeywords: Record<string, string[]> = {
    fitness: ["workout", "gym", "fitness", "exercise", "training", "run"],
    food: ["food", "recipe", "cook", "eat", "meal", "kitchen", "bake"],
    travel: ["travel", "trip", "vacation", "explore", "adventure", "tour"],
    tech: ["tech", "code", "developer", "app", "software", "ai", "build"],
    beauty: ["beauty", "makeup", "skincare", "hair", "glow", "tutorial"],
    music: ["music", "song", "sing", "beat", "cover", "guitar", "piano"],
    comedy: ["funny", "comedy", "joke", "prank", "skit", "laugh"],
    education: ["learn", "how", "tips", "guide", "tutorial", "explain"],
    lifestyle: ["lifestyle", "daily", "routine", "vlog", "day", "life"],
  };

  for (const [cat, keywords] of Object.entries(categoryKeywords)) {
    if (keywords.some((kw) => titleLower.includes(kw))) {
      category = cat;
      break;
    }
  }

  const hashtags = [
    ...HASHTAG_CATEGORIES[category].slice(0, 5),
    ...HASHTAG_CATEGORIES.general.slice(0, 3),
  ];

  // Generate simple caption based on tone
  const toneTemplates: Record<string, string> = {
    casual: `Just dropped this 🔥 ${title}`,
    professional: `New content: ${title}. What do you think?`,
    funny: `POV: ${title} 😂`,
    motivational: `${title} — Your sign to start today 💪`,
  };

  const caption = toneTemplates[tone || "casual"] || `${title} ✨`;

  return NextResponse.json({
    caption,
    hashtags,
    hook: "",
    source: "template",
    categories: Object.keys(HASHTAG_CATEGORIES),
  });
}
