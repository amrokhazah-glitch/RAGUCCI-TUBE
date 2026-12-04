import type { NextAuthOptions } from "next-auth";
import GoogleProvider from "next-auth/providers/google";

// Google sign-in with the YouTube scope, so RAGUCCI TUBE can read the signed-in
// user's subscriptions AND act on their behalf when they tap (like a video,
// subscribe to a channel). Official OAuth — no scraping.
export const authOptions: NextAuthOptions = {
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID || "",
      clientSecret: process.env.GOOGLE_CLIENT_SECRET || "",
      authorization: {
        params: {
          scope: "openid email profile https://www.googleapis.com/auth/youtube.force-ssl",
          access_type: "offline",
          prompt: "consent",
        },
      },
    }),
  ],
  callbacks: {
    async jwt({ token, account }) {
      if (account?.access_token) token.accessToken = account.access_token as string;
      return token;
    },
    async session({ session, token }) {
      (session as unknown as { accessToken?: string }).accessToken = token.accessToken as string | undefined;
      return session;
    },
  },
};
