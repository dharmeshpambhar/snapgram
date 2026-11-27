import express from "express";
import isAuthenticated from "../middlewares/isAuthenticated.js";
import isAdmin from "../middlewares/isAdmin.js";
import {
    deletePostAdmin,
    deleteStoryAdmin,
    deleteUserAdmin,
    getAdminStats,
    getAllPostsAdmin,
    getAllStoriesAdmin,
    getAllUsersAdmin,
    toggleUserRole,
} from "../controllers/admin.controller.js";

const router = express.Router();

router.use(isAuthenticated, isAdmin);

router.route("/stats").get(getAdminStats);
router.route("/users").get(getAllUsersAdmin);
router.route("/users/:id/role").patch(toggleUserRole);
router.route("/users/:id").delete(deleteUserAdmin);
router.route("/posts").get(getAllPostsAdmin);
router.route("/posts/:id").delete(deletePostAdmin);
router.route("/stories").get(getAllStoriesAdmin);
router.route("/stories/:id").delete(deleteStoryAdmin);

export default router;
