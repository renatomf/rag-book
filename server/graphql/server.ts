// GRAPHQL SERVER SETUP

import { ApolloServer } from "@apollo/server";
import { Context, createContext } from "./context";
import { typeDefs } from "./schema";
import { resolvers } from "./resolvers";
import { NextRequest } from "next/server";
import { devLog } from "@/lib/utils";

const server = new ApolloServer<Context>({
  typeDefs,
  resolvers,
  introspection: process.env.NODE_ENV !== "production",
  formatError: (error) => {
    console.error("GraphQL Error", error);

    if (process.env.NODE_ENV === "production") {
      if (
        error.message.includes("Authentication required") ||
        error.message.includes("Access denied")
      ) {
        return error;
      }
    }

    return new Error("Internal server error");
  },
});

const startPromise = server.start();

export async function handler(req: NextRequest) {
  await startPromise;

  const allowedOrigins =
    process.env.ALLOWED_ORIGINS ||
    (process.env.NODE_ENV === "development" ? "http://localhost:3000" : "*");

  if (req.method === "OPTIONS") {
    return new Response(null, {
      status: 204,
      headers: {
        "Access-Control-Allow-Origin": allowedOrigins,
        "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
        "Access-Control-Allow-Headers": "Content-Type, Authorization",
        "Access-Control-Max-Age": "86400",
        "Access-Control-Allow-Credentials": "true",
      },
    });
  }

  if (req.method !== "POST") {
    return new Response("GraphQl endpoint = POST only", { status: 405 });
  }

  const body = await req.json();
  devLog.log(body);

  // For POST Requests set CSRF

  const operationName = body.operationName;

  const isMutationRequiringCsrf =
    operationName === "CreateDocument" || operationName === "UpdateDocument";

  if (isMutationRequiringCsrf) {
    const csrfToken = req.headers.get("X-CSRF-Token");

    if (!csrfToken) {
      return new Response(
        JSON.stringify({
          errors: [{ message: "Missing CSRF Token" }],
        }),
        {
          status: 403,
          headers: {
            "Content-Type": "application/json",
          },
        },
      );
    }

    const context = await createContext({ req });
    const result = await server.executeOperation(
      {
        query: body.query,
        variables: body.variables,
        operationName: body.operationName,
      },
      {
        contextValue: context,
      },
    );

    const responseBody = result.body.kind === "single" ? result.body.singleResult : result.body.initialResult;

    return new Response(JSON.stringify(responseBody), {
      status: 200,
      headers: {
        "Content-Type": "application/json",
        "Access-Control-Allow-Origin": process.env.ALLOW_ORIGINS!,
        "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
        "Access-Control-Allow-Headers": "Content-Type, Authorization",
      }
    })
  }
}
