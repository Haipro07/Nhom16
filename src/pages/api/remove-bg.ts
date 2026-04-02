import type { NextApiRequest, NextApiResponse } from "next";

import {
  consumeRemoveBgUsage,
  getRemoveBgPublicIp,
  getRemoveBgUsage,
} from "@/lib/server-side/remove-bg-usage";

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

type RemoveBgPayload = {
  imageBase64?: string;
  mimeType?: string;
  outputFormat?: "image/png" | "image/webp";
};

const SUPPORTED_INPUT_MIME_TYPES = new Set([
  "image/png",
  "image/jpeg",
  "image/jpg",
  "image/webp",
]);
const PY_SERVICE_BASE_URL =
  process.env.PY_SERVICE_BASE_URL?.trim() || "http://127.0.0.1:5001";
const REMBG_SERVICE_URL = `${PY_SERVICE_BASE_URL}/remove-bg`;

export const config = {
  api: {
    bodyParser: {
      sizeLimit: "16mb",
    },
    responseLimit: false,
  },
  maxDuration: 60,
};

function extractBase64(input: string): { base64: string; mimeType?: string } {
  const trimmed = input.trim();
  const dataUrlMatch = trimmed.match(/^data:([^;]+);base64,(.+)$/);

  if (dataUrlMatch) {
    return {
      base64: dataUrlMatch[2],
      mimeType: dataUrlMatch[1],
    };
  }

  return { base64: trimmed };
}

async function removeBackgroundWithService(
  inputBuffer: Buffer,
  normalizedInputMimeType: string,
  resolvedOutputFormat: "image/png" | "image/webp",
) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 60_000);

  try {
    const response = await fetch(REMBG_SERVICE_URL, {
      method: "POST",
      headers: {
        "Content-Type": normalizedInputMimeType,
        Accept: resolvedOutputFormat,
        "X-Output-Format": resolvedOutputFormat,
      },
      body: new Uint8Array(inputBuffer),
      signal: controller.signal,
    });

    if (!response.ok) {
      const message = await response.text();

      throw new Error(message || "rembg service request failed.");
    }

    const arrayBuffer = await response.arrayBuffer();
    const contentType =
      response.headers.get("Content-Type") || resolvedOutputFormat;

    return {
      buffer: Buffer.from(arrayBuffer),
      contentType,
    };
  } finally {
    clearTimeout(timeout);
  }
}

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse<ErrorResponse | UsageResponse | Buffer>,
) {
  const ip = getRemoveBgPublicIp(req);

  if (req.method === "GET") {
    return res.status(200).json(getRemoveBgUsage(ip));
  }

  if (req.method !== "POST") {
    res.setHeader("Allow", "GET, POST");
    return res.status(405).json({ error: "Method not allowed." });
  }

  const {
    imageBase64,
    mimeType,
    outputFormat,
  } = (req.body ?? {}) as RemoveBgPayload;

  if (typeof imageBase64 !== "string" || !imageBase64.trim()) {
    return res.status(400).json({ error: "Missing imageBase64 payload." });
  }

  const { base64, mimeType: dataUrlMime } = extractBase64(imageBase64);
  const resolvedMimeType =
    (typeof mimeType === "string" && mimeType.trim()) ||
    dataUrlMime ||
    "image/png";
  const resolvedOutputFormat =
    outputFormat === "image/webp" ? "image/webp" : "image/png";
  const normalizedInputMimeType =
    resolvedMimeType === "image/jpg" ? "image/jpeg" : resolvedMimeType;

  if (!SUPPORTED_INPUT_MIME_TYPES.has(normalizedInputMimeType)) {
    return res.status(400).json({
      error: `Unsupported input format: ${resolvedMimeType}`,
    });
  }

  try {
    const usage = consumeRemoveBgUsage(ip);

    if (!usage.allowed) {
      return res.status(429).json({
        error:
          "You have used all 5 background removals for this public IP today. Please try again tomorrow.",
        usage,
      });
    }

    const inputBuffer = Buffer.from(base64, "base64");
    const { buffer, contentType } = await removeBackgroundWithService(
      inputBuffer,
      normalizedInputMimeType,
      resolvedOutputFormat,
    );

    res.setHeader("Content-Type", contentType);
    res.setHeader("Cache-Control", "no-store");
    res.setHeader("X-Daily-Limit", String(usage.limit));
    res.setHeader("X-Daily-Remaining", String(usage.remaining));
    res.setHeader("X-Daily-Used", String(usage.used));
    res.setHeader("X-Input-Mime-Type", normalizedInputMimeType);
    res.setHeader("X-Output-Mime-Type", contentType);
    return res.status(200).send(buffer);
  } catch (error) {
    console.error(error);
    const message =
      error instanceof Error
        ? error.message
        : "Failed to remove background via rembg service.";

    return res.status(500).json({ error: message });
  }
}
