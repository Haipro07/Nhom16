import type { NextApiRequest, NextApiResponse } from "next";

type ErrorResponse = {
  error: string;
};

type ReviewResponse = {
  review: string;
};

function normalizeLocale(locale: string) {
  if (locale.startsWith("vi")) {
    return "vi";
  }

  return "en";
}

function buildReviewPrompt(prompt: string, locale: string) {
  const normalizedLocale = normalizeLocale(locale);
  const isVietnamese = normalizedLocale === "vi";

  return isVietnamese
    ? [
        "Bạn là một chuyên gia review prompt.",
        "Hãy đánh giá prompt dưới đây theo 4 tiêu chí: rõ ràng, cụ thể, đủ ngữ cảnh, và dễ dùng.",
        "Trả lời bằng tiếng Việt, ngắn gọn, thực tế, và có thể hành động ngay.",
        "Nếu prompt chưa tốt, bắt buộc thêm phần 'Gợi ý cải thiện' với 3-5 gợi ý cụ thể, dễ làm ngay, ưu tiên viết lại câu chữ hoặc bổ sung ngữ cảnh còn thiếu.",
        "Cấu trúc trả lời:",
        "1. Nhận xét tổng quan 1-2 câu",
        "2. 3 điểm mạnh",
        "3. 3 điểm cần cải thiện",
        "4. Gợi ý cải thiện cụ thể nếu prompt chưa tốt",
        "5. Phiên bản prompt đã cải tiến",
        "Prompt cần review:",
        prompt,
      ].join("\n")
    : [
        "You are an expert prompt reviewer.",
        "Evaluate the prompt below for clarity, specificity, context, and usability.",
        "Reply in English, keep it concise, practical, and immediately actionable.",
        "If the prompt is weak, include a 'Suggested improvements' section with 3-5 concrete fixes that are easy to apply right away, especially rewrites or missing context additions.",
        "Use this structure:",
        "1. Overall assessment in 1-2 sentences",
        "2. 3 strengths",
        "3. 3 improvements",
        "4. Suggested improvements if the prompt is weak",
        "5. An improved version of the prompt",
        "Prompt to review:",
        prompt,
      ].join("\n");
}

function buildContinuationPrompt(reviewText: string, locale: string) {
  const normalizedLocale = normalizeLocale(locale);
  const isVietnamese = normalizedLocale === "vi";

  return isVietnamese
    ? [
        "Bạn vừa review prompt nhưng bị cắt giữa chừng.",
        "Hãy tiếp tục đúng từ chỗ còn dang dở, không lặp lại nội dung đã có, giữ nguyên tiếng Việt, và chỉ trả về phần tiếp nối tự nhiên.",
        "Đừng mở đầu lại từ đầu.",
        "Phần review đang có:",
        reviewText,
      ].join("\n")
    : [
        "You were reviewing a prompt, but the response was cut off.",
        "Continue exactly from where it stopped, do not repeat anything already written, keep the same English tone, and return only the natural continuation.",
        "Do not restart from the beginning.",
        "Current review:",
        reviewText,
      ].join("\n");
}

async function requestReviewChunk(
  apiKey: string,
  prompt: string,
  locale: string
) {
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
            parts: [
              {
                text: prompt,
              },
            ],
          },
        ],
        generationConfig: {
          temperature: 0.4,
          maxOutputTokens: 1400,
        },
      }),
    }
  );

  if (!response.ok) {
    const errorMessage = await getUpstreamErrorMessage(response);

    throw new Error(errorMessage);
  }

  const result = (await response.json()) as {
    candidates?: Array<{
      content?: {
        parts?: Array<{ text?: string }>;
      };
      finishReason?: string;
    }>;
  };

  const candidate = result.candidates?.[0];
  const text = candidate?.content?.parts
    ?.map((part) => part.text ?? "")
    .join("")
    .trim();

  return {
    finishReason: candidate?.finishReason ?? "",
    text,
    locale,
  };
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
  res: NextApiResponse<ErrorResponse | ReviewResponse>
) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Method not allowed." });
  }

  const { prompt, locale } = req.body ?? {};

  if (typeof prompt !== "string" || !prompt.trim()) {
    return res.status(400).json({ error: "Invalid prompt payload." });
  }

  const apiKey =
    process.env.GOOGLE_PROMPT_REVIEW_API_KEY ??
    process.env.GOOGLE_GEMINI_API_KEY ??
    process.env.GOOGLE_TTS_API_KEY ??
    process.env.NEXT_PUBLIC_GOOGLE_TTS_API_KEY;

  if (!apiKey) {
    return res.status(500).json({ error: "Missing Gemini API key." });
  }

  try {
    const normalizedLocale = normalizeLocale(String(locale ?? ""));
    const initialChunk = await requestReviewChunk(
      apiKey,
      buildReviewPrompt(prompt.trim(), normalizedLocale),
      normalizedLocale
    );
    let reviewText = initialChunk.text ?? "";

    if (!reviewText) {
      return res.status(502).json({ error: "Review text is empty." });
    }

    if (initialChunk.finishReason === "MAX_TOKENS") {
      try {
        const continuationChunk = await requestReviewChunk(
          apiKey,
          buildContinuationPrompt(reviewText, normalizedLocale),
          normalizedLocale
        );

        if (continuationChunk.text) {
          reviewText = `${reviewText}\n${continuationChunk.text}`;
        }
      } catch (error) {
        console.error(error);
      }
    }

    return res.status(200).json({ review: reviewText });
  } catch (error) {
    console.error(error);
    const message =
      error instanceof Error ? error.message : "Failed to review prompt.";

    return res.status(500).json({ error: message });
  }
}
