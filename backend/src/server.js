import app from "./app.js";
import { env } from "./config/env.js";
import { pingDatabase } from "./config/db.js";

async function startServer() {
  try {
    await pingDatabase();

    app.listen(env.port, () => {
      console.log(`VRS backend running on http://localhost:${env.port}`);
    });
  } catch (error) {
    console.error("Failed to start server:", error.message);
    process.exit(1);
  }
}

startServer();
