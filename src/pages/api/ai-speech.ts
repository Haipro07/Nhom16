import type { NextApiRequest, NextApiResponse } from "next";

import {
  consumeUsage,
  getPublicIp,
  getUsage,
} from "@/lib/server-side/ai-speech-usage";

type ErrorResponse = {
  error: string;
};

type UsageResponse = {
  date: string;
  limit: number;
  remaining: number;
  used: number;
};

async function getUpstreamErrorMessage(response: Response) {
  try {
    const data = (await response.json()) as {
      error?: { message?: string };
    };

    return data.error?.message ?? `Speech server responded with ${response.status}.`;
  } catch {
    return `Speech server responded with ${response.status}.`;
  }
}

function pcmToWavBuffer(pcmData: Int16Array, sampleRate: number) {
  const buffer = new ArrayBuffer(44 + pcmData.length * 2);
  const view = new DataView(buffer);

  const writeString = (offset: number, value: string) => {
    for (let index = 0; index < value.length; index++) {
      view.setUint8(offset + index, value.charCodeAt(index));
    }
  };

  writeString(0, "RIFF");
  view.setUint32(4, 32 + pcmData.length * 2, true);
  writeString(8, "WAVE");
  writeString(12, "fmt ");
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  writeString(36, "data");
  view.setUint32(40, pcmData.length * 2, true);

  for (let index = 0; index < pcmData.length; index++) {
    view.setInt16(44 + index * 2, pcmData[index], true);
  }

  return Buffer.from(buffer);
}

export const config = {
  api: {
    bodyParser: {
      sizeLimit: "1mb",
    },
    responseLimit: "8mb",
  },
  maxDuration: 15,
};

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse<ErrorResponse | UsageResponse | Buffer>
) {
  const ip = getPublicIp(req);

  if (req.method === "GET") {
    return res.status(200).json(getUsage(ip));
  }

  if (req.method !== "POST") {
    res.setHeader("Allow", "GET, POST");
    return res.status(405).json({ error: "Method not allowed." });
  }

  const { text, voice, style, apiKey: customApiKey } = req.body ?? {};

  if (
    typeof text !== "string" ||
    typeof voice !== "string" ||
    typeof style !== "string"
  ) {
    return res.status(400).json({ error: "Invalid request payload." });
  }

  const apiKey =
    typeof customApiKey === "string" && customApiKey.trim()
      ? customApiKey.trim()
      : process.env.GOOGLE_TTS_API_KEY;

  if (!apiKey) {
    return res.status(500).json({ error: "Missing GOOGLE_TTS_API_KEY." });
  }

  const shouldEnforceUsage =
    !(typeof customApiKey === "string" && customApiKey.trim());
  const usage = shouldEnforceUsage
    ? consumeUsage(ip, text.trim().length)
    : getUsage(ip);

  if (shouldEnforceUsage && !usage.allowed) {
    return res.status(429).json({
      error: "You have reached the daily limit of 1000 characters.",
      ...usage,
    });
  }

  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-tts:generateContent?key=${apiKey}`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          contents: [{ parts: [{ text: `${style}: ${text}` }] }],
          generationConfig: {
            responseModalities: ["AUDIO"],
            speechConfig: {
              voiceConfig: {
                prebuiltVoiceConfig: { voiceName: voice },
              },
            },
          },
        }),
      }
    );

    if (!response.ok) {
      const errorMessage = await getUpstreamErrorMessage(response);

      return res.status(response.status).json({
        error: errorMessage,
      });
    }

    const result = await response.json();
    const audioData = result.candidates?.[0]?.content?.parts?.[0]?.inlineData;

    if (!audioData?.data) {
      return res.status(502).json({ error: "Audio data is empty." });
    }

    const pcmBuffer = Buffer.from(audioData.data, "base64");
    const pcm16 = new Int16Array(
      pcmBuffer.buffer,
      pcmBuffer.byteOffset,
      Math.floor(pcmBuffer.byteLength / 2)
    );
    const sampleRate = Number.parseInt(
      audioData.mimeType?.match(/rate=(\d+)/)?.[1] ?? "24000",
      10
    );
    const wavBuffer = pcmToWavBuffer(
      pcm16,
      Number.isNaN(sampleRate) ? 24000 : sampleRate
    );

    res.setHeader("Content-Type", "audio/wav");
    res.setHeader("Cache-Control", "no-store");
    res.setHeader("X-Daily-Limit", String(usage.limit));
    res.setHeader("X-Daily-Remaining", String(usage.remaining));
    res.setHeader("X-Daily-Used", String(usage.used));
    return res.status(200).send(wavBuffer);
  } catch (error) {
    console.error(error);
    const message =
      error instanceof Error ? error.message : "Failed to generate speech.";

    return res.status(500).json({ error: message });
  }
}
