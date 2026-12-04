import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

// The signed-in user's Google access token (server-side only — never sent to the client).
export async function getAccessToken(): Promise<string | undefined> {
  const s = await getServerSession(authOptions);
  return (s as unknown as { accessToken?: string })?.accessToken;
}
