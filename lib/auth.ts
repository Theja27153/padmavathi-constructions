import { cookies } from "next/headers";
import { users } from "@/data/users";
import { normalizeEmail } from "@/lib/mock-db";
import { AuthSession, User } from "@/types";
import { SESSION_COOKIE_NAME } from "@/lib/constants";
import { openSession, sealSession, SESSION_TTL_MS } from "@/lib/session-token";

function sessionKey(): Buffer {
  const configured = process.env.DEMO_SESSION_SECRET;
  if (configured && /^[a-f0-9]{64}$/i.test(configured)) {
    return Buffer.from(configured, "hex");
  }
  // Stable local-only key permits an immediately runnable development demo.
  if (!configured && process.env.NODE_ENV === "development") {
    return Buffer.from("local development demo only!!!!!", "utf8");
  }
  throw new Error("DEMO_SESSION_SECRET must contain 64 hexadecimal characters.");
}

export const findUserByEmail = (email: string) =>
  users.find((user) => normalizeEmail(user.email) === normalizeEmail(email));

export const verifyCredentials = (email: string, password: string) => {
  const user = findUserByEmail(email);
  if (!user || user.password !== password) return null;
  return user;
};

export const persistSession = async (session: AuthSession): Promise<boolean> => {
  const token = sealSession(session, sessionKey());
  if (!token) return false;
  const cookieStore = await cookies();
  cookieStore.set({
    name: SESSION_COOKIE_NAME,
    value: token,
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    expires: new Date(session.expiresAt),
  });
  return true;
};

export const getSession = async (): Promise<AuthSession | null> => {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  return token ? openSession(token, sessionKey()) : null;
};

export const destroySession = async () => {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE_NAME);
};

export const createSession = async ({ id, name, email, role, department }: User) => {
  const session: AuthSession = {
    user: { id, name, email, role, department },
    expiresAt: Date.now() + SESSION_TTL_MS,
    createdInvoices: [],
  };
  if (!await persistSession(session)) throw new Error("Unable to start demo session.");
  return session;
};
