// This has to be the first import, so that it runs before the files that use the settings
import "./utils/check-settings.js";
import express from "express";
import cors from "cors";

import authRoutes from "./routes/auth.routes.js";
import categoriesRoutes from "./routes/categories.routes.js";
import billRoutes from "./routes/bills.routes.js";
import budgetRoutes from "./routes/budgets.routes.js";
import subscriptionRoutes from "./routes/subscriptions.routes.js";

const app = express();

// Turns the JSON that the client sends into an object we can read from req.body
app.use(express.json());

// Browsers only let a website call this API if the API says that it's allowed.
// These are the websites we allow. Either one can be left out of .env.
const allowedSites: string[] = [];
if (process.env.CLIENT_URL) {
  allowedSites.push(process.env.CLIENT_URL);
}
if (process.env.CLIENT_URL_NETLIFY) {
  allowedSites.push(process.env.CLIENT_URL_NETLIFY);
}

app.use(
  cors({
    origin: allowedSites,
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  }),
);

const PORT = process.env.PORT || 5050;

app.get("/", (_req, res) => {
  res.send("<h1>Hello</h1>");
});

// Each group of routes lives in its own file in the routes folder
app.use("/api/auth", authRoutes);
app.use("/api/categories", categoriesRoutes);
app.use("/api/bills", billRoutes);
app.use("/api/budgets", budgetRoutes);
app.use("/api/subscriptions", subscriptionRoutes);

app.listen(PORT, () => {
  console.log(`running at http://localhost:${PORT}`);
});
