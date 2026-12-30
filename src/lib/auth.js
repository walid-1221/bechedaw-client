import { betterAuth } from "better-auth";
import { mongodbAdapter } from "@better-auth/mongo-adapter";
import { jwt } from "better-auth/plugins";
import { createAuthMiddleware, APIError } from "better-auth/api";
import { ObjectId } from "mongodb";
import { getDb, mongoClient } from "./mongodb";

// Password policy, enforced here on the server (Better Auth backend).
// The register form checks the same rules for UX, but only this runs
// for direct API calls too: min 6 chars, at least one uppercase and
// one lowercase letter.
const MIN_PASSWORD_LENGTH = 6;

function validatePassword(password) {
  if (typeof password !== "string" || password.length < MIN_PASSWORD_LENGTH) {
    throw new APIError("BAD_REQUEST", {
      message: `Password must be at least ${MIN_PASSWORD_LENGTH} characters long.`,
    });
  }
  if (!/[A-Z]/.test(password) || !/[a-z]/.test(password)) {
    throw new APIError("BAD_REQUEST", {
      message:
        "Password must contain at least one uppercase letter and one lowercase letter.",
    });
  }
}

const useTransactions = process.env.BETTER_AUTH_MONGO_TRANSACTIONS === "true";

// Google OAuth (optional). Only registered when both credentials are
// set in client/.env.local, so email/password auth keeps working
// unchanged when Google is not configured. The browser button is
// shown only when NEXT_PUBLIC_GOOGLE_AUTH_ENABLED=true (same switch).
const googleClientId = process.env.GOOGLE_CLIENT_ID;
const googleClientSecret = process.env.GOOGLE_CLIENT_SECRET;
const googleEnabled = Boolean(googleClientId && googleClientSecret);

export const auth = betterAuth({
  // Read from env per Better Auth docs; BETTER_AUTH_URL is also the
  // JWT issuer/audience the Express server verifies against.
  secret: process.env.BETTER_AUTH_SECRET,
  baseURL: process.env.BETTER_AUTH_URL || "http://localhost:3000",

  database: mongodbAdapter(getDb(), useTransactions ? { client: mongoClient } : undefined),

  emailAndPassword: {
    enabled: true,
    minPasswordLength: MIN_PASSWORD_LENGTH,
    maxPasswordLength: 128,
  },

  // Google sign-in. Redirect URI to register in Google Cloud Console:
  // {BETTER_AUTH_URL}/api/auth/callback/google
  // Google users are created like "buy" sign-ups by the database hook
  // below (role "user", sellerStatus null); they can apply to become
  // a seller afterwards. Their Google picture is stored as
  // profileImage via the user.fields mapping.
  ...(googleEnabled
    ? {
        socialProviders: {
          google: {
            clientId: googleClientId,
            clientSecret: googleClientSecret,
            prompt: "select_account consent",
          },
        },
      }
    : {}),

  user: {
    // Assignment schema: the collection is named "users", and Better
    // Auth's built-in `image` field is stored as `profileImage`.
    // App code (signUp, useSession) keeps using `image`; only the
    // physical MongoDB field is profileImage.
    modelName: "users",
    fields: {
      image: "profileImage",
    },
    additionalFields: {
      // Transient registration choice sent by the register form.
      // input: true so sign-up may send it; returned: false so it is
      // never exposed in API responses. The database hook below turns
      // it into role/sellerStatus and strips it from the stored user.
      accountType: {
        type: ["buy", "sell"],
        required: false,
        input: true,
        returned: false,
      },
      // Server-owned fields. input: false means clients can NEVER set
      // them at sign-up/sign-in/update, even by calling the API directly.
      role: {
        type: ["user", "seller", "admin"],
        required: false,
        defaultValue: "user",
        input: false,
      },
      sellerStatus: {
        type: ["pending", "approved", "rejected"],
        required: false,
        defaultValue: null,
        input: false,
      },
      isBanned: {
        type: "boolean",
        required: false,
        defaultValue: false,
        input: false,
      },
      // Profile fields the user may set at registration / via updateUser.
      phone: {
        type: "string",
        required: false,
        defaultValue: null,
        input: true,
      },
      address: {
        type: "string",
        required: false,
        defaultValue: null,
        input: true,
      },
      businessName: {
        type: "string",
        required: false,
        defaultValue: null,
        input: true,
      },
      businessDescription: {
        type: "string",
        required: false,
        defaultValue: null,
        input: true,
      },
      wishlist: {
        type: "string[]",
        required: false,
        defaultValue: [],
        input: true,
      },
      banReason: {
        type: "string",
        required: false,
        defaultValue: null,
        input: false,
      },
      banExpires: {
        type: "date",
        required: false,
        defaultValue: null,
        input: false,
      },
    },
  },

  databaseHooks: {
    user: {
      create: {
        before: async (user) => {
          const { accountType, ...rest } = user;

          if (accountType !== undefined && accountType !== "buy" && accountType !== "sell") {
            throw new APIError("BAD_REQUEST", {
              message: 'accountType must be either "buy" or "sell".',
            });
          }

          const isSeller = accountType === "sell";

          // role & sellerStatus are derived here, on the server, from
          // accountType — never taken from what the client sent.
          // Buy  -> role "user", sellerStatus null (unset)
          // Sell -> role "seller", sellerStatus "pending" (needs approval)
          return {
            data: {
              ...rest,
              role: isSeller ? "seller" : "user",
              sellerStatus: isSeller ? "pending" : null,
              isBanned: false,
              banReason: null,
              banExpires: null,
            },
          };
        },
        after: async (user) => {
          // accountType is a transient sign-up input. The adapter merges
          // returned hook data with the original payload, so the field
          // can still be persisted — remove it from the stored document.
          // role/sellerStatus (derived above) are the lasting record.
          if (!user || !("accountType" in user)) return;
          try {
            const filter = /^[a-fA-F0-9]{24}$/.test(user.id)
              ? { _id: new ObjectId(user.id) }
              : { _id: user.id };
            await getDb()
              .collection("users")
              .updateOne(filter, { $unset: { accountType: "" } });
          } catch (error) {
            console.warn("Could not remove transient accountType field:", error.message);
          }
        },
      },
    },
  },

  hooks: {
    before: createAuthMiddleware(async (ctx) => {
      if (ctx.path === "/sign-up/email") {
        validatePassword(ctx.body?.password);
        const { accountType } = ctx.body ?? {};
        if (accountType !== undefined && accountType !== "buy" && accountType !== "sell") {
          throw new APIError("BAD_REQUEST", {
            message: 'accountType must be either "buy" or "sell".',
          });
        }
      }
      if (ctx.path === "/reset-password" || ctx.path === "/change-password") {
        validatePassword(ctx.body?.newPassword);
      }
    }),
  },

  plugins: [
    jwt({
      jwt: {
        // Keep authorization claims out of the token: the Express server
        // verifies the signature via JWKS, then loads the user (role,
        // sellerStatus, isBanned) fresh from MongoDB for every request.
        definePayload: ({ user }) => ({
          // A custom payload replaces the default one entirely, so set
          // sub explicitly — the Express server identifies the user by it.
          sub: user.id,
          id: user.id,
          email: user.email,
        }),
      },
    }),
  ],
});
