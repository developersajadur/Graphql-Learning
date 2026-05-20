/// src/server.ts

import "dotenv/config";

import http from "http";
import {Request, Response} from "express";

import { ApolloServer } from "@apollo/server";
import { expressMiddleware } from "@as-integrations/express5";


import app from "./app";

import { typeDefs } from "./graphql/schema";
import { resolvers } from "./graphql/resolvers";

import { getUser } from "./middlewares/auth";

const startServer = async () => {
  try {
    const apolloServer = new ApolloServer({
      typeDefs,
      resolvers,
    });

    await apolloServer.start();

    app.use(
      "/graphql",
      expressMiddleware(apolloServer, {
        context: async ({ req }: { req: Request }) => {
          try {
            const token =
              req.headers.authorization?.replace(
                "Bearer ",
                ""
              );

            if (!token) {
              return {
                user: null,
              };
            }

            const user = getUser(token);

            return {
              user,
            };
          } catch {
            return {
              user: null,
            };
          }
        },
      })
    );

    const PORT = process.env.PORT || 4000;

    const httpServer = http.createServer(app);

    httpServer.listen(PORT, () => {
      console.log(
        `Server running at http://localhost:${PORT}/graphql`
      );
    });
  } catch (error) {
    console.error("Server startup failed:", error);

    process.exit(1);
  }
};

startServer();