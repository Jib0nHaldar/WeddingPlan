import { ObjectId } from "mongodb"

import { db } from "@/lib/mongo"

/**
 * Checks a user document/session payload for either the current `isBlocked`
 * flag or the legacy `blocked` flag.
 */
export function isBlockedUser(user: unknown) {
  const flags = user as
    | { blocked?: unknown; isBlocked?: unknown }
    | null
    | undefined
  return flags?.isBlocked === true || flags?.blocked === true
}

/**
 * Used by Better Auth's session-creation hook (auth infrastructure) to deny
 * new sessions for blocked accounts. Request handlers use the session user
 * or the Express API instead of querying MongoDB directly.
 */
export async function isUserBlocked(userId: unknown) {
  const objectId =
    userId instanceof ObjectId
      ? userId
      : typeof userId === "string" && ObjectId.isValid(userId)
        ? new ObjectId(userId)
        : null

  if (!objectId) {
    return false
  }

  const user = await db
    .collection("user")
    .findOne({ _id: objectId }, { projection: { blocked: 1, isBlocked: 1 } })

  return isBlockedUser(user)
}
