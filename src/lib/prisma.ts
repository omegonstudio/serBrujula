import { PrismaClient } from "@prisma/client";

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

// #region agent log
(() => {
  try {
    const raw = process.env.DATABASE_URL ?? "";
    let host: string | null = null;
    let port: string | null = null;
    let db: string | null = null;
    try {
      const u = new URL(raw);
      host = u.hostname || null;
      port = u.port || null;
      db = u.pathname?.replace(/^\//, "") || null;
    } catch {
      host = "parse_error";
    }
    fetch("http://127.0.0.1:7505/ingest/cb0fb76d-7e65-48eb-89dd-50a1cb7db979", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Debug-Session-Id": "a8d2ab",
      },
      body: JSON.stringify({
        sessionId: "a8d2ab",
        runId: "pre-fix",
        hypothesisId: "B_D",
        location: "src/lib/prisma.ts:init",
        message: "prisma_database_url_target",
        data: {
          hasDatabaseUrl: Boolean(raw),
          host,
          port,
          db,
          isLocalhost5434: host === "localhost" && port === "5434",
        },
        timestamp: Date.now(),
      }),
    }).catch(() => {});
  } catch {
    /* ignore */
  }
})();
// #endregion

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log:
      process.env.NODE_ENV === "development"
        ? ["error", "warn"]
        : ["error"],
  });

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}
