import "dotenv/config";

// The server can't work without these settings, so check for them before anything
// else. Without this it would start normally, and only fail later with a confusing error.
const neededSettings = ["DATABASE_URL", "JWT_SECRET"];

for (const setting of neededSettings) {
  if (!process.env[setting]) {
    console.error(
      `${setting} is missing. Add it to server/.env (see .env.example).`,
    );
    process.exit(1); // stop the server, 1 means that something went wrong
  }
}
