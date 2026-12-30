import { existsSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { resolve } from "node:path";
import { createAuthServer } from "./auth.js";

if (existsSync(".env")) process.loadEnvFile(".env");

const isMain = process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href;

if (isMain) {
  const port = Number(process.env.PORT || 3001);
  const host = process.env.HOST || "127.0.0.1";
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error("PORT must be an integer between 1 and 65535.");
  }

  const app = createAuthServer();
  app.server.on("error", (error) => {
    console.error("Authentication API failed to start:", error);
    process.exitCode = 1;
  });
  app.server.listen(port, host, () => {
    console.log(`Authentication API listening at http://${host}:${port}`);
  });

  for (const signal of ["SIGINT", "SIGTERM"]) {
    process.on(signal, () => {
      app.close().then(
        () => process.exit(),
        (error) => {
          console.error("Failed to close authentication API:", error);
          process.exitCode = 1;
        },
      );
    });
  }
}
