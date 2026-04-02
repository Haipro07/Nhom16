import fs from "node:fs";
import path from "node:path";

import Database from "better-sqlite3";

const DB_DIR = path.join(process.cwd(), "data");
const DB_PATH = path.join(DB_DIR, "app.sqlite");

type LegacyTableConfig = {
  fileName: string;
  sourceTable: string;
  usedColumn: string;
  insertSql: string;
};

const LEGACY_TABLES: LegacyTableConfig[] = [
  {
    fileName: "ai-speech.sqlite",
    sourceTable: "ai_speech_usage",
    usedColumn: "used_chars",
    insertSql: `
      INSERT INTO ai_speech_usage (ip, usage_date, used_chars, created_at, updated_at)
      VALUES (?, ?, ?, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
      ON CONFLICT(ip, usage_date)
      DO UPDATE SET
        used_chars = MAX(used_chars, excluded.used_chars),
        updated_at = CURRENT_TIMESTAMP
    `,
  },
  {
    fileName: "ai-prompt-review.sqlite",
    sourceTable: "ai_prompt_review_usage",
    usedColumn: "used_count",
    insertSql: `
      INSERT INTO ai_prompt_review_usage (ip, usage_date, used_count, created_at, updated_at)
      VALUES (?, ?, ?, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
      ON CONFLICT(ip, usage_date)
      DO UPDATE SET
        used_count = MAX(used_count, excluded.used_count),
        updated_at = CURRENT_TIMESTAMP
    `,
  },
  {
    fileName: "remove-bg.sqlite",
    sourceTable: "remove_bg_usage",
    usedColumn: "used_count",
    insertSql: `
      INSERT INTO remove_bg_usage (ip, usage_date, used_count, created_at, updated_at)
      VALUES (?, ?, ?, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
      ON CONFLICT(ip, usage_date)
      DO UPDATE SET
        used_count = MAX(used_count, excluded.used_count),
        updated_at = CURRENT_TIMESTAMP
    `,
  },
];

let database: Database.Database | null = null;
let legacyMigrationCompleted = false;

function createSchema(db: Database.Database) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS ai_speech_usage (
      ip TEXT NOT NULL,
      usage_date TEXT NOT NULL,
      used_chars INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      PRIMARY KEY (ip, usage_date)
    );

    CREATE TABLE IF NOT EXISTS ai_prompt_review_usage (
      ip TEXT NOT NULL,
      usage_date TEXT NOT NULL,
      used_count INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      PRIMARY KEY (ip, usage_date)
    );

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

function migrateLegacyDatabaseFiles(db: Database.Database) {
  if (legacyMigrationCompleted) {
    return;
  }

  for (const legacy of LEGACY_TABLES) {
    const legacyPath = path.join(DB_DIR, legacy.fileName);

    if (!fs.existsSync(legacyPath)) {
      continue;
    }

    const legacyDb = new Database(legacyPath, { readonly: true });

    try {
      const rows = legacyDb
        .prepare(
          `SELECT ip, usage_date, ${legacy.usedColumn} AS used_value FROM ${legacy.sourceTable}`
        )
        .all() as Array<{
        ip: string;
        usage_date: string;
        used_value: number;
      }>;

      const insert = db.prepare(legacy.insertSql);

      for (const row of rows) {
        insert.run(row.ip, row.usage_date, row.used_value);
      }
    } finally {
      legacyDb.close();
    }
  }

  legacyMigrationCompleted = true;
}

export function getDatabase() {
  if (!database) {
    fs.mkdirSync(DB_DIR, { recursive: true });

    database = new Database(DB_PATH);
    database.pragma("journal_mode = WAL");
    createSchema(database);
    migrateLegacyDatabaseFiles(database);
  }

  return database;
}

export const SHARED_DB_PATH = DB_PATH;
