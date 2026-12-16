import { ObjectId } from "mongodb"

import { db } from "@/lib/mongo"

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
    .findOne({ _id: objectId }, { projection: { blocked: 1 } })

  return user?.blocked === true
}
