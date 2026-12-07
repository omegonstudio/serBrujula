import { prisma } from "@/lib/prisma";

export async function getContent(key: string, fallback = ""): Promise<string> {
  try {
    const row = await prisma.siteContent.findUnique({ where: { key } });
    // #region agent log
    fetch("http://127.0.0.1:7505/ingest/cb0fb76d-7e65-48eb-89dd-50a1cb7db979", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Debug-Session-Id": "a8d2ab",
      },
      body: JSON.stringify({
        sessionId: "a8d2ab",
        runId: "pre-fix",
        hypothesisId: "A_C_E",
        location: "src/modules/cms/application/content.ts:getContent",
        message: "cms_getContent_ok",
        data: { key, found: Boolean(row) },
        timestamp: Date.now(),
      }),
    }).catch(() => {});
    // #endregion
    return row?.value ?? fallback;
  } catch (error) {
    // #region agent log
    const msg = error instanceof Error ? error.message : String(error);
    fetch("http://127.0.0.1:7505/ingest/cb0fb76d-7e65-48eb-89dd-50a1cb7db979", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Debug-Session-Id": "a8d2ab",
      },
      body: JSON.stringify({
        sessionId: "a8d2ab",
        runId: "pre-fix",
        hypothesisId: "A_C_E",
        location: "src/modules/cms/application/content.ts:getContent",
        message: "cms_getContent_error",
        data: {
          key,
          errorName: error instanceof Error ? error.name : "unknown",
          unreachableLocalhost5434: /localhost:5434/i.test(msg),
          unreachableGeneric: /Can't reach database server/i.test(msg),
        },
        timestamp: Date.now(),
      }),
    }).catch(() => {});
    // #endregion
    throw error;
  }
}

export async function getContentMap(keys: string[]): Promise<Record<string, string>> {
  const rows = await prisma.siteContent.findMany({
    where: { key: { in: keys } },
  });
  const map: Record<string, string> = {};
  for (const key of keys) map[key] = "";
  for (const row of rows) map[row.key] = row.value;
  return map;
}

export async function listContents() {
  return prisma.siteContent.findMany({ orderBy: { key: "asc" } });
}

export async function upsertContent(input: {
  key: string;
  value: string;
  type?: "TEXT" | "RICHTEXT" | "IMAGE" | "JSON";
  updatedById?: string;
}) {
  return prisma.siteContent.upsert({
    where: { key: input.key },
    create: {
      key: input.key,
      value: input.value,
      type: input.type ?? "TEXT",
      updatedById: input.updatedById,
    },
    update: {
      value: input.value,
      type: input.type,
      updatedById: input.updatedById,
    },
  });
}
