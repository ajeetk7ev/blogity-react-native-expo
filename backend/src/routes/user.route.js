import express from "express";

import { protect } from "../middlewares/protect.middleware.js";
import { updateProfile } from "../controllers/user.controller.js";

const router = express.Router();

router.put("/", protect,updateProfile);

export default router;
