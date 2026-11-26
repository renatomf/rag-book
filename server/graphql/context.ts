import { AuthenticatedUser } from "@/config/auth";
import { db } from "@/config/database";
import { getAuth } from "@clerk/nextjs/server";
import { Prisma } from "@/generated/prisma/client";
import { GraphQLError } from "graphql"
import { NextRequest } from "next/server";
import { tranformUserToContext } from "@/config/auth";
export interface Context {
  user?: AuthenticatedUser;
  prisma: typeof db;
};

async function findUserWithRetry(clerkId: string, retries = 2) {
  for (let i = 0; i < retries; i++) {
    try {
      return await db.user.findUnique({
        where: { clerkId }
      })
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P1001") {
        if (i === retries) {
          throw new GraphQLError("Service temporarily unavailable. Please try again later.",

            {
              extensions: { code: "SERVICE_ANAVAILABLE" }
            }
          )
        }

        await new Promise(resolve => setTimeout(resolve, 1000));
        continue;
      }

      throw error;
    }
  }
};

export async function createContext({req}: { req: NextRequest }): Promise<Context> {
  // Implementation for creating context

  let user: AuthenticatedUser | undefined;

  const auth = getAuth(req);

  if (auth.userId) {
    const dbUser = await findUserWithRetry(auth.userId);

    if (dbUser) {
      user = tranformUserToContext(dbUser);
    }
  }

  return { 
    user, 
    prisma: db 
  };
}