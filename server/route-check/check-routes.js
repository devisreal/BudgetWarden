// Calls all 20 routes of the server and records how each one behaves.
//
// How to use it (start the server in another terminal first):
//   node route-check/check-routes.js save      saves the results to before.json
//   node route-check/check-routes.js compare   checks the results still match before.json
//
// It uses the database in .env. It makes its own test user, only touches that
// user's data, and deletes the user at the end. Your own data is left alone.

import "dotenv/config";
import fs from "fs";
import pg from "pg";

const mode = process.argv[2];
if (mode !== "save" && mode !== "compare") {
  console.log("Say what to do: save or compare");
  process.exit(1);
}

// Set CHECK_URL if the server is running somewhere else
const baseUrl = process.env.CHECK_URL || `http://localhost:${process.env.PORT}`;
const resultsFile = new URL("./before.json", import.meta.url);

// Makes the test user different on every run
const runId = "r" + Date.now();
const username = `routecheck${runId}`;
const email = `${username}@example.com`;
const password = "route-check-password";

const results = {};
let token = "";

// Some values change on every run (ids, slugs, times). Swap them for a label
// that still shows their type, so that two runs can be compared.
function hideChangingValues(value, key) {
  if (Array.isArray(value)) {
    return value.map((item) => hideChangingValues(item, key));
  }
  if (value !== null && typeof value === "object") {
    const copy = {};
    for (const name of Object.keys(value)) {
      copy[name] = hideChangingValues(value[name], name);
    }
    return copy;
  }
  if (value === null) return null;
  if (key === "id" || key === "user_id") return `<id: ${typeof value}>`;
  if (key === "authToken") return `<token: ${typeof value}>`;
  if (key === "created_at" || key === "updated_at") {
    return `<time: ${typeof value}>`;
  }
  if (typeof value === "string") {
    let text = value.replaceAll(runId, "<run>");
    // Slugs end with a dash and up to 2 random characters
    if (key === "slug") text = text.replace(/-[a-z0-9]{0,2}$/, "-<random>");
    return text;
  }
  return value;
}

// Calls one route and stores its status code and reply under the given name
async function check(name, method, path, body, authorization) {
  const headers = { "Content-Type": "application/json" };
  if (authorization) headers.Authorization = authorization;

  const response = await fetch(baseUrl + path, {
    method: method,
    headers: headers,
    body: body ? JSON.stringify(body) : undefined,
  });

  const text = await response.text();
  let reply = text;
  try {
    reply = JSON.parse(text);
  } catch {
    // Not JSON (for example an empty reply), so keep it as text
  }

  // The database does not promise an order for categories, so sort them
  if (path === "/api/categories" && Array.isArray(reply)) {
    reply.sort((a, b) => a.name.localeCompare(b.name));
  }

  if (results[name]) throw new Error(`Two checks are called "${name}"`);
  results[name] = {
    route: `${method} ${path.replace(/\/(?!(spend-by|api|auth))[^/]*-[^/]*$/, "/:slug")}`,
    status: response.status,
    contentType: response.headers.get("content-type"),
    reply: hideChangingValues(reply),
  };
  return reply;
}

// The same, but logged in as the test user
function checkLoggedIn(name, method, path, body) {
  return check(name, method, path, body, `Bearer ${token}`);
}

// Calls a route as the test user without recording the result
async function callLoggedIn(method, path) {
  const response = await fetch(baseUrl + path, {
    method: method,
    headers: { Authorization: `Bearer ${token}` },
  });
  // 204 means "done, nothing to send back"
  return response.status === 204 ? null : response.json();
}

// Is a website with this address allowed to call the API?
async function checkCors(name, origin) {
  const response = await fetch(baseUrl + "/", { headers: { Origin: origin } });
  const allowed = response.headers.get("access-control-allow-origin");
  results[name] = { allowed: allowed === origin };
}

async function checkAuth() {
  const newUser = { username, email, password };

  await check("register: empty form", "POST", "/api/auth/register", {});
  await check("register", "POST", "/api/auth/register", newUser);
  await check(
    "register: same user again",
    "POST",
    "/api/auth/register",
    newUser,
  );

  await check("login: empty form", "POST", "/api/auth/login", {});
  await check("login: unknown email", "POST", "/api/auth/login", {
    email: `nobody${runId}@example.com`,
    password,
  });
  await check("login: wrong password", "POST", "/api/auth/login", {
    email,
    password: "wrong",
  });
  const login = await check("login", "POST", "/api/auth/login", {
    email,
    password,
  });
  token = login.authToken;

  await checkLoggedIn("validate", "GET", "/api/auth/validate");
  await checkLoggedIn("profile", "GET", "/api/auth/profile");

  const edited = {
    first_name: "Route",
    last_name: "Check",
    username,
    email,
    currency: "GBP",
    income: 1234.5,
  };
  await checkLoggedIn(
    "edit profile: empty form",
    "PUT",
    "/api/auth/profile/edit",
    {},
  );
  await checkLoggedIn(
    "edit profile: income of 0",
    "PUT",
    "/api/auth/profile/edit",
    {
      ...edited,
      income: 0,
    },
  );
  await checkLoggedIn("edit profile", "PUT", "/api/auth/profile/edit", edited);
  await checkLoggedIn(
    "edit profile: new username",
    "PUT",
    "/api/auth/profile/edit",
    {
      ...edited,
      username: `${username}new`,
    },
  );
  await checkLoggedIn("profile after editing", "GET", "/api/auth/profile");
}

// Every protected route must refuse a missing token and a bad token
async function checkTokens() {
  const protectedRoutes = [
    ["GET", "/api/auth/profile"],
    ["GET", "/api/auth/validate"],
    ["PUT", "/api/auth/profile/edit"],
    ["GET", "/api/categories"],
    ["GET", "/api/categories/spend-by-category"],
  ];
  for (const area of ["bills", "budgets", "subscriptions"]) {
    protectedRoutes.push(["GET", `/api/${area}`]);
    protectedRoutes.push(["POST", `/api/${area}`]);
    protectedRoutes.push(["PUT", `/api/${area}/not-real`]);
    protectedRoutes.push(["DELETE", `/api/${area}/not-real`]);
  }
  for (const [method, path] of protectedRoutes) {
    await check(`no token: ${method} ${path}`, method, path);
    await check(
      `bad token: ${method} ${path}`,
      method,
      path,
      undefined,
      "Bearer nope",
    );
  }
}

// Bills, budgets and subscriptions all work the same way, so one function
// checks any of them. "item" is a correct form, "changes" are the edits to make,
// and "dateField" and "moneyField" are the names that differ between them.
async function checkItems(area, item, changes, moneyField, dateField) {
  const path = `/api/${area}`;

  await checkLoggedIn(`${area}: empty list`, "GET", path);
  await checkLoggedIn(`${area}: add empty form`, "POST", path, {});
  await checkLoggedIn(`${area}: add with 0`, "POST", path, {
    ...item,
    [moneyField]: 0,
  });
  // That adds a real item, so remove it again to start the next checks with an empty list
  const addedItems = await callLoggedIn("GET", path);
  for (const addedItem of addedItems) {
    await callLoggedIn("DELETE", `${path}/${addedItem.slug}`);
  }
  await checkLoggedIn(`${area}: add with negative money`, "POST", path, {
    ...item,
    [moneyField]: -5,
  });
  await checkLoggedIn(`${area}: add with text as money`, "POST", path, {
    ...item,
    [moneyField]: "lots",
  });
  await checkLoggedIn(`${area}: add with unknown category`, "POST", path, {
    ...item,
    category_id: 999999999,
  });
  if (dateField) {
    await checkLoggedIn(`${area}: add with past date`, "POST", path, {
      ...item,
      [dateField]: "2020-01-15",
    });
    await checkLoggedIn(`${area}: add with bad date`, "POST", path, {
      ...item,
      [dateField]: "not a date",
    });
  }

  await checkLoggedIn(`${area}: add`, "POST", path, item);
  const list = await checkLoggedIn(`${area}: list`, "GET", path);
  const slug = list[0].slug;

  await checkLoggedIn(`${area}: edit empty form`, "PUT", `${path}/${slug}`, {});
  await checkLoggedIn(
    `${area}: edit unknown slug`,
    "PUT",
    `${path}/not-real`,
    item,
  );
  await checkLoggedIn(
    `${area}: edit with unknown category`,
    "PUT",
    `${path}/${slug}`,
    {
      ...item,
      category_id: 999999999,
    },
  );
  if (dateField) {
    await checkLoggedIn(
      `${area}: edit with past date`,
      "PUT",
      `${path}/${slug}`,
      {
        ...item,
        [dateField]: "2020-01-15",
      },
    );
  }
  // The slug only changes when the name does, so check both
  await checkLoggedIn(`${area}: edit, same name`, "PUT", `${path}/${slug}`, {
    ...item,
    ...changes,
  });
  await checkLoggedIn(`${area}: edit, new name`, "PUT", `${path}/${slug}`, {
    ...item,
    ...changes,
    name: "Renamed item",
  });
  const editedList = await checkLoggedIn(
    `${area}: list after editing`,
    "GET",
    path,
  );

  await checkLoggedIn(
    `${area}: delete unknown slug`,
    "DELETE",
    `${path}/not-real`,
  );

  // Returned so that the item can be deleted at the end
  return editedList[0].slug;
}

async function run(db) {
  const home = await check("home", "GET", "/");
  if (home !== "<h1>Hello</h1>") {
    throw new Error(`${baseUrl} is not the BudgetWarden server`);
  }

  await checkCors("cors: the client", process.env.CLIENT_URL);
  await checkCors("cors: another website", "https://not-allowed.example.com");

  await checkAuth();
  await checkTokens();

  const categories = await checkLoggedIn(
    "categories",
    "GET",
    "/api/categories",
  );
  const food = categories.find((category) => category.name === "Food").id;
  const housing = categories.find((category) => category.name === "Housing").id;

  await checkLoggedIn(
    "spending: nothing paid",
    "GET",
    "/api/categories/spend-by-category",
  );

  const billSlug = await checkItems(
    "bills",
    {
      name: "Test item",
      category_id: food,
      amount: 42.5,
      due_date: "2099-01-15",
    },
    { amount: 30, is_paid: true },
    "amount",
    "due_date",
  );
  await checkLoggedIn("bills: add a paid bill", "POST", "/api/bills", {
    name: "Paid bill",
    category_id: housing,
    amount: 70,
    due_date: "2099-02-15",
    is_paid: true,
  });
  await checkLoggedIn(
    "spending: two paid bills",
    "GET",
    "/api/categories/spend-by-category",
  );

  const budgetSlug = await checkItems(
    "budgets",
    { name: "Test item", category_id: food, amount: 250.75 },
    { amount: 300 },
    "amount",
  );
  const subscriptionSlug = await checkItems(
    "subscriptions",
    {
      name: "Test item",
      category_id: food,
      cost: 9.99,
      billing_cycle: "monthly",
      renewal_date: "2099-01-15",
    },
    { cost: 12, is_active: false },
    "cost",
    "renewal_date",
  );

  // What the server's own code receives from the database. JSON turns dates
  // into text, so the replies above cannot show this.
  const columnTypes = {};
  const userRows = await db.query("SELECT * FROM users WHERE email = $1", [
    email,
  ]);
  const userId = userRows.rows[0].id;
  const firstRows = { users: userRows.rows[0] };

  const categoryRows = await db.query("SELECT * FROM categories LIMIT 1");
  firstRows.categories = categoryRows.rows[0];

  for (const table of ["bills", "budgets", "subscriptions"]) {
    const { rows } = await db.query(
      `SELECT * FROM ${table} WHERE user_id = $1`,
      [userId],
    );
    firstRows[table] = rows[0];
  }

  for (const table of Object.keys(firstRows)) {
    columnTypes[table] = {};
    for (const column of Object.keys(firstRows[table])) {
      const value = firstRows[table][column];
      columnTypes[table][column] =
        value instanceof Date ? "Date" : typeof value;
    }
  }
  results["column types"] = columnTypes;

  await checkLoggedIn("bills: delete", "DELETE", `/api/bills/${billSlug}`);
  await checkLoggedIn(
    "budgets: delete",
    "DELETE",
    `/api/budgets/${budgetSlug}`,
  );
  await checkLoggedIn(
    "subscriptions: delete",
    "DELETE",
    `/api/subscriptions/${subscriptionSlug}`,
  );
  await checkLoggedIn("budgets: list after deleting", "GET", "/api/budgets");
}

function saveResults() {
  fs.writeFileSync(resultsFile, JSON.stringify(results, null, 2) + "\n");
  console.log(`Saved ${Object.keys(results).length} results to before.json`);
}

function compareResults() {
  const before = JSON.parse(fs.readFileSync(resultsFile, "utf8"));
  const names = new Set([...Object.keys(before), ...Object.keys(results)]);
  let differences = 0;

  for (const name of names) {
    const oldResult = JSON.stringify(before[name], null, 2);
    const newResult = JSON.stringify(results[name], null, 2);
    if (oldResult !== newResult) {
      differences++;
      console.log(
        `\nDIFFERENT: ${name}\nbefore: ${oldResult}\nnow: ${newResult}`,
      );
    }
  }

  if (differences > 0) {
    console.log(`\n${differences} of ${names.size} results are different`);
    process.exitCode = 1;
  } else {
    console.log(`All ${names.size} results match before.json`);
  }
}

const db = new pg.Client({ connectionString: process.env.DATABASE_URL });
await db.connect();
try {
  await run(db);
  if (mode === "save") saveResults();
  else compareResults();
} finally {
  // Deleting the test user also deletes their bills, budgets and subscriptions.
  // The email is different on every run, so this can only match the test user.
  const deleted = await db.query("DELETE FROM users WHERE email = $1", [email]);
  console.log(`Test users removed: ${deleted.rowCount}`);
  await db.end();
}
