import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import Google from "next-auth/providers/google";
import { PrismaAdapter } from "@auth/prisma-adapter";
import bcrypt from "bcryptjs";
import { prisma } from "./prisma";

declare module "next-auth" {
  interface User {
    id: string;
    role: string;
  }
  interface Session {
    user: {
      id: string;
      role: string;
      name: string | null;
      email: string | null;
      image: string | null;
    };
  }
}

export function getAllowedCrmEmails(): Set<string> {
  const raw = process.env.CRM_ALLOWED_EMAILS || "";
  return new Set(
    raw
      .split(",")
      .map((email) => email.trim().toLowerCase())
      .filter(Boolean)
  );
}

export function isAllowedCrmEmail(email?: string | null): boolean {
  if (!email) return false;
  const allowed = getAllowedCrmEmails();
  if (allowed.size === 0) return false;
  return allowed.has(email.trim().toLowerCase());
}

const googleClientId =
  process.env.GOOGLE_CLIENT_ID || process.env.AUTH_GOOGLE_ID || "";
const googleClientSecret =
  process.env.GOOGLE_CLIENT_SECRET || process.env.AUTH_GOOGLE_SECRET || "";

export const { handlers, signIn, signOut, auth } = NextAuth({
  adapter: PrismaAdapter(prisma),
  session: { strategy: "jwt" },
  pages: {
    signIn: "/login",
    error: "/login",
  },
  providers: [
    ...(googleClientId && googleClientSecret
      ? [
          Google({
            clientId: googleClientId,
            clientSecret: googleClientSecret,
            allowDangerousEmailAccountLinking: true,
          }),
        ]
      : []),
    Credentials({
      name: "credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) return null;

        const email = (credentials.email as string).trim().toLowerCase();
        if (!isAllowedCrmEmail(email)) return null;

        const user = await prisma.user.findUnique({
          where: { email },
        });

        if (!user || !user.passwordHash) return null;

        const isValid = await bcrypt.compare(
          credentials.password as string,
          user.passwordHash
        );

        if (!isValid) return null;

        return {
          id: user.id,
          email: user.email,
          name: user.name,
          role: "ADMIN",
        };
      },
    }),
  ],
  callbacks: {
    async signIn({ user, account, profile }) {
      const email = (
        user?.email ||
        (profile as { email?: string } | undefined)?.email ||
        ""
      )
        .trim()
        .toLowerCase();

      if (!isAllowedCrmEmail(email)) {
        return false;
      }

      if (account?.provider === "google") {
        const emailVerified = (profile as { email_verified?: boolean } | undefined)
          ?.email_verified;
        if (emailVerified === false) {
          return false;
        }
      }

      // Ensure existing allowlisted user records have ADMIN role
      await prisma.user.updateMany({
        where: { email, role: { not: "ADMIN" } },
        data: { role: "ADMIN" },
      });

      return true;
    },
    async jwt({ token, user }) {
      if (user) {
        const email = (user.email || token.email || "").trim().toLowerCase();
        if (isAllowedCrmEmail(email)) {
          if ((user as { role?: string }).role !== "ADMIN" && user.id) {
            await prisma.user
              .update({
                where: { id: user.id },
                data: { role: "ADMIN" },
              })
              .catch(() => {});
          }
          token.role = "ADMIN";
        } else {
          token.role = (user as { role?: string }).role || "STAFF";
        }
        token.id = user.id;
        token.email = email;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.role = (token.role as string) || "STAFF";
        session.user.email = (token.email as string) || session.user.email;
        (session.user as { id?: string }).id = token.id as string;
      }
      return session;
    },
  },
});

export async function requireCrmSession() {
  const session = await auth();
  if (
    !session?.user?.email ||
    !isAllowedCrmEmail(session.user.email) ||
    session.user.role !== "ADMIN"
  ) {
    return null;
  }
  return session;
}
