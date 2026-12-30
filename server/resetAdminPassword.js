import { existsSync } from "node:fs";
import { createInterface } from "node:readline/promises";
import { resolve } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { resetAdminPassword } from "./auth.js";

if (existsSync(".env")) process.loadEnvFile(".env");

function readHidden(prompt) {
  const input = process.stdin;
  if (!input.isTTY || typeof input.setRawMode !== "function") {
    throw new Error("Run this command in an interactive terminal so the password can be entered privately.");
  }

  return new Promise((resolveInput, rejectInput) => {
    let value = "";
    const finish = (error) => {
      input.removeListener("data", onData);
      input.setRawMode(false);
      input.pause();
      process.stdout.write("\n");
      if (error) rejectInput(error);
      else resolveInput(value);
    };
    const onData = (chunk) => {
      for (const character of chunk) {
        if (character === "\u0003") {
          finish(new Error("Password reset cancelled."));
          return;
        }
        if (character === "\r" || character === "\n") {
          finish();
          return;
        }
        if (character === "\u0008" || character === "\u007f") {
          value = value.slice(0, -1);
        } else {
          value += character;
        }
      }
    };

    process.stdout.write(prompt);
    input.setEncoding("utf8");
    input.setRawMode(true);
    input.resume();
    input.on("data", onData);
  });
}

async function main() {
  const databasePath = resolve(process.env.DATABASE_PATH || "data/msr-admin.sqlite");
  if (!existsSync(databasePath)) {
    throw new Error(`Database not found at ${databasePath}. Start the API or check DATABASE_PATH.`);
  }

  const database = new DatabaseSync(databasePath);
  try {
    const prompt = createInterface({ input: process.stdin, output: process.stdout });
    const email = await prompt.question("Admin email: ");
    prompt.close();

    const password = await readHidden("New password (hidden): ");
    const confirmation = await readHidden("Confirm new password (hidden): ");
    if (password !== confirmation) throw new Error("Passwords do not match.");

    const admin = resetAdminPassword(database, email, password);
    console.log(`Password updated for ${admin.email}. Existing sessions for this admin were signed out.`);
  } finally {
    database.close();
  }
}

main().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
