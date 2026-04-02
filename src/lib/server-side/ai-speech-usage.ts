import type { NextApiRequest } from "next";

import { getDatabase } from "@/lib/server-side/sqlite";

export const DAILY_CHAR_LIMIT = 1000;

type UsageRow = {
  used_chars: number;
};

export type AiSpeechUsage = {
  date: string;
  ip: string;
  limit: number;
  remaining: number;
  used: number;
  allowed?: boolean;
};

function getUtcDateKey(date = new Date()) {
  return date.toISOString().slice(0, 10);
}

export function getPublicIp(req: NextApiRequest) {
  const forwardedFor = req.headers["x-forwarded-for"];

  if (typeof forwardedFor === "string" && forwardedFor.trim()) {
    return forwardedFor.split(",")[0]?.trim() ?? "unknown";
  }

  if (Array.isArray(forwardedFor) && forwardedFor.length > 0) {
    return forwardedFor[0].split(",")[0]?.trim() ?? "unknown";
  }

  const realIp = req.headers["x-real-ip"];

  if (typeof realIp === "string" && realIp.trim()) {
    return realIp.trim();
  }

  return req.socket.remoteAddress ?? "unknown";
}

export function getUsage(ip: string): AiSpeechUsage {
  const db = getDatabase();
  const usageDate = getUtcDateKey();
  const row = db
    .prepare(
      "SELECT used_chars FROM ai_speech_usage WHERE ip = ? AND usage_date = ?"
    )
    .get(ip, usageDate) as UsageRow | undefined;

  const used = row?.used_chars ?? 0;

  return {
    date: usageDate,
    ip,
    limit: DAILY_CHAR_LIMIT,
    remaining: Math.max(0, DAILY_CHAR_LIMIT - used),
    used,
  };
}

export function consumeUsage(ip: string, chars: number): AiSpeechUsage {
  const db = getDatabase();
  const usageDate = getUtcDateKey();
  const current = getUsage(ip);

  if (current.remaining < chars) {
    return {
      ...current,
      allowed: false,
    };
  }

  const nextUsed = current.used + chars;

  db.prepare(
    `
      INSERT INTO ai_speech_usage (ip, usage_date, used_chars, created_at, updated_at)
      VALUES (?, ?, ?, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
      ON CONFLICT(ip, usage_date)
      DO UPDATE SET
        used_chars = excluded.used_chars,
        updated_at = CURRENT_TIMESTAMP
    `
  ).run(ip, usageDate, nextUsed);

  return {
    date: usageDate,
    ip,
    limit: DAILY_CHAR_LIMIT,
    remaining: Math.max(0, DAILY_CHAR_LIMIT - nextUsed),
    used: nextUsed,
    allowed: true,
  };
}
