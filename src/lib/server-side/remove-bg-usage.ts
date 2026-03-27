import fs from "node:fs";
import path from "node:path";

import Database from "better-sqlite3";
import type { NextApiRequest } from "next";

import { getPublicIp } from "@/lib/server-side/ai-speech-usage";

export const REMOVE_BG_LIMIT = 5;
const DB_DIR = path.join(process.cwd(), "data");
const DB_PATH = path.join(DB_DIR, "remove-bg.sqlite");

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

let database: Database.Database | null = null;

function getLocalDateKey(date = new Date()) {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Ho_Chi_Minh",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);
}

function getDatabase() {
  if (!database) {
    fs.mkdirSync(DB_DIR, { recursive: true });

    database = new Database(DB_PATH);
    database.pragma("journal_mode = WAL");
    database.exec(`
      CREATE TABLE IF NOT EXISTS remove_bg_usage (
        ip TEXT NOT NULL,
        usage_date TEXT NOT NULL,
        used_count INTEGER NOT NULL DEFAULT 0,
        created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
        updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
        PRIMARY KEY (ip, usage_date)
      );
    `);
  }

  return database;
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
