// Express knows nothing about "req.token". We add it ourselves in
// middleware/auth.middleware.ts, so this file tells TypeScript that it exists.
//
// This is the only advanced bit of TypeScript in the server, and you don't need
// to understand it line by line. It means: "every Express request also has a
// token, and it looks like our TokenPayload type".
//
// Careful: the token is only really there on routes that use the "authorise"
// middleware. TypeScript can't check that for us.

declare namespace Express {
  interface Request {
    token: import("./domain.js").TokenPayload;
  }
}
