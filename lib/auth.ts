import { betterAuth } from "better-auth"
import { mongodbAdapter } from "@better-auth/mongo-adapter"
import { jwt } from "better-auth/plugins"
import { APIError } from "better-auth/api"

import { db, mongoClient } from "@/lib/mongo"
import { isUserBlocked } from "@/lib/user-status"

type SignupInput = {
  accountType?: unknown
  role?: unknown
}

const PASSWORD_PATTERN = /^(?=.*[a-z])(?=.*[A-Z]).{6,}$/

export const auth = betterAuth({
  baseURL: process.env.BETTER_AUTH_URL,
  secret: process.env.BETTER_AUTH_SECRET,

  emailAndPassword: {
    enabled: true,
    minPasswordLength: 6,
  },
  socialProviders: {
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    },
  },
  account: {
    accountLinking: {
      enabled: true,
      trustedProviders: ["google"],
    },
  },

  user: {
    additionalFields: {
      role: {
        type: ["customer", "vendor", "admin"],
        required: false,
        defaultValue: "customer",
        input: false,
      },
      accountType: {
        type: ["customer", "vendor"],
        required: false,
        input: true,
      },
      isBlocked: {
        type: "boolean",
        required: false,
        defaultValue: false,
        input: false,
      },
      subscriptionPlan: {
        type: ["free", "premium"],
        required: false,
        defaultValue: "free",
        input: false,
      },
      subscriptionExpiresAt: {
        type: "string",
        required: false,
        input: false,
      },
      // Legacy aliases kept in sync with the fields above.
      vendorPlan: {
        type: ["free", "premium"],
        required: false,
        defaultValue: "free",
        input: false,
      },
      blocked: {
        type: "boolean",
        required: false,
        defaultValue: false,
        input: false,
      },
      phone: {
        type: "string",
        required: false,
        input: true,
      },
      city: {
        type: "string",
        required: false,
        input: true,
      },
      weddingDate: {
        type: "string",
        required: false,
        input: true,
      },
      bio: {
        type: "string",
        required: false,
        input: true,
      },
      businessName: {
        type: "string",
        required: false,
        input: true,
      },
    },
  },

  hooks: {
    before: async (ctx) => {
      const path = (ctx as { path?: string }).path
      if (path === "/sign-up/email" || path === "/change-password") {
        const body = ctx.body as { password?: unknown } | undefined
        if (
          typeof body?.password === "string" &&
          !PASSWORD_PATTERN.test(body.password)
        ) {
          throw new APIError("BAD_REQUEST", {
            message:
              "Password must be at least 6 characters with one uppercase and one lowercase letter.",
          })
        }
      }
    },
  },

  databaseHooks: {
    user: {
      create: {
        before: async (user) => {
          const requested = (user as SignupInput).accountType
          const role =
            requested === "vendor" || (user as SignupInput).role === "vendor"
              ? "vendor"
              : "customer"
          const nextUser = { ...(user as Record<string, unknown>) }
          delete nextUser.accountType

          return {
            data: {
              ...nextUser,
              role,
              isBlocked: false,
              blocked: false,
              subscriptionPlan: "free",
              vendorPlan: "free",
            },
          }
        },
      },
      update: {
        before: async (user) => {
          const protectedFields = [
            "role",
            "isBlocked",
            "blocked",
            "subscriptionPlan",
            "vendorPlan",
            "subscriptionExpiresAt",
          ]
          if (protectedFields.some((field) => field in user)) {
            return false
          }
        },
      },
    },
    session: {
      create: {
        before: async (session) => {
          if (await isUserBlocked(session.userId)) {
            return false
          }
        },
      },
    },
  },

  database: mongodbAdapter(db, {
    client: mongoClient,
  }),
  plugins: [jwt()],
})
