import type { UserTable } from "../db/schema.ts"
import { hashApiKey } from "../lib/crypto.ts"
import { db } from "../db/db.ts"
import { defineMiddleware } from "hono/handler"

export type ApiKeyEnv = {
  Variables: {
    apiKeyUser: Pick<typeof UserTable.$inferSelect, "id" | "role" | "email">
  }
}

export const apiKeyAuth = defineMiddleware<ApiKeyEnv>(async (c, next) => {
  const key = c.req.header("X-API-Key")
  if (key == null || key.trim() === "") {
    return c.json({ error: "Missing API Key" }, 401)
  }

  const keyHash = hashApiKey(key)
  const apiKey = await db.query.ApiKeyTable.findFirst({ where: { keyHash } })

  if (apiKey == null) {
    return c.json({ error: "Invalid API Key" }, 401)
  }

  const user = await db.query.UserTable.findFirst({
    where: { id: apiKey.userId },
    columns: { id: true, role: true, email: true },
  })

  if (user == null) {
    return c.json({ error: "Invalid API Key" }, 401)
  }

  // 图片底部被截断的部分，正常应补全：
  c.set("apiKeyUser", user)
  await next()
})