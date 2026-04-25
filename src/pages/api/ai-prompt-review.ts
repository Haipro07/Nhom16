import type { NextApiRequest, NextApiResponse } from "next";

import {
  consumePromptReviewUsage,
  getPromptReviewPublicIp,
  getPromptReviewUsage,
} from "@/lib/server-side/ai-prompt-review-usage";

type ErrorResponse = {
  error: string;
  usage?: UsageResponse;
};

type UsageResponse = {
  date: string;
  limit: number;
  remaining: number;
  used: number;
};

type ReviewResponse = {
  review: string;
  usage?: UsageResponse;
};

type GeminiCandidate = {
  content?: {
    parts?: Array<{ text?: string }>;
  };
  finishReason?: string;
};

function normalizeLocale(locale: string) {
  return locale.startsWith("vi") ? "vi" : "en";
}

function buildReviewPrompt(prompt: string, locale: string) {
  const isVietnamese = normalizeLocale(locale) === "vi";

  return isVietnamese
    ? [
        "Bạn là một chuyên gia đánh giá prompt.",
        "Chỉ trả lời prompt có tốt hay không. Không đưa ra gợi ý cải thiện hay viết lại prompt.",
        "Trả lời ngắn gọn bằng tiếng Việt theo cấu trúc:",
        "- Đánh giá tổng quan: Tốt / Chưa tốt",
        "- Lý do: tối đa 2 câu",
        "Prompt cần đánh giá:",
        prompt,
      ].join("\n")
    : [
        "You are an expert prompt evaluator.",
        "Only judge whether the prompt is good or not good. Do not suggest improvements or rewrite the prompt.",
        "Reply in English using this exact structure:",
        "- Overall verdict: Good / Not good",
        "- Reason: at most 2 short sentences",
        "Prompt to evaluate:",
        prompt,
      ].join("\n");
}

function buildContinuationPrompt(previousText: string, locale: string) {
  const isVietnamese = normalizeLocale(locale) === "vi";

  return isVietnamese
    ? [
        "Bạn đã trả lời đánh giá prompt nhưng bị cắt giữa chừng.",
        "Hãy tiếp tục đúng từ chỗ còn dang dở, không lặp lại phần đã có.",
        "Chỉ trả về phần nối tiếp tự nhiên và ngắn gọn.",
        "Nội dung hiện có:",
        previousText,
      ].join("\n")
    : [
        "Your prompt evaluation was cut off.",
        "Continue exactly from where it stopped, without repeating anything already written.",
        "Return only the natural continuation, keep it short.",
        "Current text:",
        previousText,
      ].join("\n");
}

async function getUpstreamErrorMessage(response: Response) {
  try {
    const data = (await response.json()) as {
      error?: { message?: string };
    };

    return (
      data.error?.message ??
      `Prompt review service responded with ${response.status}.`
    );
  } catch {
    return `Prompt review service responded with ${response.status}.`;
  }
}

async function requestReviewChunk(apiKey: string, prompt: string) {
  const response = await fetch(
    "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": apiKey,
      },
      body: JSON.stringify({
        contents: [
          {
            parts: [{ text: prompt }],
          },
        ],
        generationConfig: {
          temperature: 0.2,
          maxOutputTokens: 512,
        },
      }),
    },
  );

  if (!response.ok) {
    const errorMessage = await getUpstreamErrorMessage(response);
    throw new Error(errorMessage);
  }

  const result = (await response.json()) as {
    candidates?: GeminiCandidate[];
  };

  const candidate = result.candidates?.[0];
  const text = candidate?.content?.parts
    ?.map((part) => part.text ?? "")
    .join("")
    .trim();

  return {
    finishReason: candidate?.finishReason ?? "",
    text,
  };
}

/**
 * Orchestrates the Gemini API call for prompt review, including handling continuation.
 * @param {string} apiKey The Gemini API key.
 * @param {string} prompt The prompt to review.
 * @param {string} locale The locale for prompt construction.
 * @returns {Promise<string>} The full review text.
 * @throws {Error} If the review text is empty or API call fails.
 */
async function getGeminiReview(
  apiKey: string,
  prompt: string,
  locale: string,
): Promise<string> {
  const normalizedLocale = normalizeLocale(locale);

  const initialChunk = await requestReviewChunk(
    apiKey,
    buildReviewPrompt(prompt.trim(), normalizedLocale),
  );

  let reviewText = initialChunk.text ?? "";
  if (!reviewText) {
    throw new Error("Review text is empty from AI.");
  }

  if (initialChunk.finishReason === "MAX_TOKENS") {
    const continuationChunk = await requestReviewChunk(apiKey, buildContinuationPrompt(reviewText, normalizedLocale));
    if (continuationChunk.text) {
      reviewText = [reviewText, continuationChunk.text].join("\n").trim();
    }
  }
  return reviewText;
}

export const config = {
  api: {
    bodyParser: {
      sizeLimit: "256kb",
    },
  },
  maxDuration: 20,
};

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse<ErrorResponse | ReviewResponse | UsageResponse>,
) {
  const ip = getPromptReviewPublicIp(req);

  if (req.method === "GET") {
    return res.status(200).json(getPromptReviewUsage(ip));
  }

  if (req.method !== "POST") {
    res.setHeader("Allow", "GET, POST");
    return res.status(405).json({ error: "Method not allowed." });
  }

  const { prompt, locale, apiKey: providedApiKey } = req.body ?? {};

  if (typeof prompt !== "string" || !prompt.trim()) {
    return res.status(400).json({ error: "Invalid prompt payload." });
  }

  const bodyApiKey =
    typeof providedApiKey === "string" && providedApiKey.trim()
      ? providedApiKey.trim()
      : "";
  const envApiKey = process.env.GOOGLE_PROMPT_REVIEW_API_KEY ?? "";
  const apiKey = bodyApiKey || envApiKey;

  if (!apiKey) {
    return res.status(500).json({ error: "Missing Gemini API key." });
  }

  try {
    const normalizedLocale = normalizeLocale(String(locale ?? ""));
    const shouldEnforceUsage = !bodyApiKey;
    const usage = shouldEnforceUsage
      ? consumePromptReviewUsage(ip)
      : getPromptReviewUsage(ip);

    if (shouldEnforceUsage && !usage.allowed) {
      return res.status(429).json({
        error: `You have used all ${usage.limit} system-key checks. Add a personal API key to continue.`,
        usage,
      });
    }

    const reviewText = await getGeminiReview(apiKey, prompt, normalizedLocale);

    return res.status(200).json({
      review: reviewText,
      usage,
    });
  } catch (error) {
    console.error(error);
    const message =
      error instanceof Error ? error.message : "Failed to review prompt.";

    return res.status(500).json({ error: message });
  }
}
