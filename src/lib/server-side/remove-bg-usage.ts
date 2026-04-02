import type { NextApiRequest } from "next";

import { getPublicIp } from "@/lib/server-side/ai-speech-usage";
import { getDatabase } from "@/lib/server-side/sqlite";

export const REMOVE_BG_LIMIT = 5;

type UsageRow = {
  used_count: number;
};

export type RemoveBgUsage = {
  date: string;
  ip: string;
  limit: number;
  remaining: number;
  used: number;
  allowed?: boolean;
};

function getLocalDateKey(date = new Date()) {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Ho_Chi_Minh",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);
}

export function getRemoveBgPublicIp(req: NextApiRequest) {
  return getPublicIp(req);
}

export function getRemoveBgUsage(ip: string): RemoveBgUsage {
  const db = getDatabase();
  const usageDate = getLocalDateKey();
  const row = db
    .prepare(
      "SELECT used_count FROM remove_bg_usage WHERE ip = ? AND usage_date = ?"
    )
    .get(ip, usageDate) as UsageRow | undefined;

  const used = row?.used_count ?? 0;

  return {
    date: usageDate,
    ip,
    limit: REMOVE_BG_LIMIT,
    remaining: Math.max(0, REMOVE_BG_LIMIT - used),
    used,
  };
}

export function consumeRemoveBgUsage(ip: string): RemoveBgUsage {
  const db = getDatabase();
  const usageDate = getLocalDateKey();
  const current = getRemoveBgUsage(ip);

  if (current.remaining <= 0) {
    return {
      ...current,
      allowed: false,
    };
  }

  const nextUsed = current.used + 1;

  db.prepare(
    `
      INSERT INTO remove_bg_usage (ip, usage_date, used_count, created_at, updated_at)
      VALUES (?, ?, ?, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
      ON CONFLICT(ip, usage_date)
      DO UPDATE SET
        used_count = excluded.used_count,
        updated_at = CURRENT_TIMESTAMP
    `
  ).run(ip, usageDate, nextUsed);

  return {
    date: usageDate,
    ip,
    limit: REMOVE_BG_LIMIT,
    remaining: Math.max(0, REMOVE_BG_LIMIT - nextUsed),
    used: nextUsed,
    allowed: true,
  };
}
