import express from "express";
import isAuthenticated from "../middlewares/isAuthenticated.js";
import upload from "../middlewares/multer.js";
import { addStory, getAllStories } from "../controllers/story.controller.js";

const router = express.Router();

router.route("/add").post(isAuthenticated, upload.single("image"), addStory);
router.route("/all").get(isAuthenticated, getAllStories);

export default router;
