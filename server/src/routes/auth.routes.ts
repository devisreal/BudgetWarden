import express from "express";
import type { Request, Response } from "express";
const router = express.Router();
import {
  editProfileController,
  loginController,
  profileController,
  registerController,
} from "../controllers/auth.controller.js";

import authorise from "../middleware/auth.middleware.js";

// Anyone can use these two. The rest go through "authorise" first, which stops
// the request unless the user is logged in.
router.post("/register", registerController);

router.post("/login", loginController);

router.get("/profile", authorise, profileController);

// The client calls this to ask "is my token still good?". If it isn't, authorise
// has already replied with an error, so getting here means the answer is yes.
router.get("/validate", authorise, (req: Request, res: Response) => {
  res.json({ isValid: true });
});

router.put("/profile/edit", authorise, editProfileController);

export default router;
