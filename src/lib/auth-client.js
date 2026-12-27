import { createAuthClient } from "better-auth/react";
import { jwtClient } from "better-auth/client/plugins";

// Same-origin auth (the Next.js app serves /api/auth/* itself), so no
// baseURL is needed: the client uses the current origin in the browser,
// which works on localhost and on the deployed Vercel domain alike.
export const authClient = createAuthClient({
  plugins: [jwtClient()],
});

export const { signIn, signUp, signOut, useSession } = authClient;
