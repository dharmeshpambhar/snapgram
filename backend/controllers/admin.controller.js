import { User } from "../models/user.model.js";
import { Post } from "../models/post.model.js";
import { Comment } from "../models/comment.model.js";
import { Story } from "../models/story.model.js";

export const getAdminStats = async (_req, res) => {
    try {
        const [totalUsers, totalPosts, totalComments, totalStories, posts, topCreators] =
            await Promise.all([
                User.countDocuments(),
                Post.countDocuments(),
                Comment.countDocuments(),
                Story.countDocuments(),
                Post.find().select("likes"),
                User.find()
                    .select("username email profilePicture posts followers role createdAt")
                    .sort({ createdAt: -1 })
                    .limit(10),
            ]);

        const totalLikes = posts.reduce((sum, p) => sum + (p.likes?.length || 0), 0);

        return res.status(200).json({
            success: true,
            stats: {
                totalUsers,
                totalPosts,
                totalComments,
                totalStories,
                totalLikes,
            },
            recentUsers: topCreators,
        });
    } catch (error) {
        console.error("getAdminStats error:", error);
        return res.status(500).json({ message: "Failed to fetch admin stats", success: false });
    }
};

export const getAllUsersAdmin = async (_req, res) => {
    try {
        const users = await User.find()
            .select("-password")
            .sort({ createdAt: -1 });
        return res.status(200).json({ success: true, users });
    } catch (error) {
        console.error("getAllUsersAdmin error:", error);
        return res.status(500).json({ message: "Failed to fetch users", success: false });
    }
};

export const toggleUserRole = async (req, res) => {
    try {
        const targetId = req.params.id;
        if (targetId === req.id) {
            return res.status(400).json({
                message: "You cannot change your own admin role.",
                success: false,
            });
        }

        const user = await User.findById(targetId).select("-password");
        if (!user) {
            return res.status(404).json({ message: "User not found", success: false });
        }

        user.role = user.role === "admin" ? "user" : "admin";
        await user.save();

        return res.status(200).json({
            message: `Updated ${user.username} to ${user.role}`,
            success: true,
            user,
        });
    } catch (error) {
        console.error("toggleUserRole error:", error);
        return res.status(500).json({ message: "Failed to update role", success: false });
    }
};

export const deleteUserAdmin = async (req, res) => {
    try {
        const targetId = req.params.id;
        if (targetId === req.id) {
            return res.status(400).json({
                message: "You cannot delete your own account from admin panel.",
                success: false,
            });
        }

        const user = await User.findById(targetId);
        if (!user) {
            return res.status(404).json({ message: "User not found", success: false });
        }

        await Promise.all([
            Post.deleteMany({ author: targetId }),
            Story.deleteMany({ author: targetId }),
            Comment.deleteMany({ author: targetId }),
            User.findByIdAndDelete(targetId),
        ]);

        return res.status(200).json({
            message: `Deleted user @${user.username}`,
            success: true,
        });
    } catch (error) {
        console.error("deleteUserAdmin error:", error);
        return res.status(500).json({ message: "Failed to delete user", success: false });
    }
};

export const getAllPostsAdmin = async (_req, res) => {
    try {
        const posts = await Post.find()
            .sort({ _id: -1 })
            .populate({ path: "author", select: "username email profilePicture" });
        return res.status(200).json({ success: true, posts });
    } catch (error) {
        console.error("getAllPostsAdmin error:", error);
        return res.status(500).json({ message: "Failed to fetch posts", success: false });
    }
};

export const deletePostAdmin = async (req, res) => {
    try {
        const postId = req.params.id;
        const post = await Post.findById(postId);
        if (!post) {
            return res.status(404).json({ message: "Post not found", success: false });
        }

        await Post.findByIdAndDelete(postId);
        await Comment.deleteMany({ post: postId });
        if (post.author) {
            await User.findByIdAndUpdate(post.author, { $pull: { posts: postId } });
        }

        return res.status(200).json({
            message: "Post deleted by admin",
            success: true,
        });
    } catch (error) {
        console.error("deletePostAdmin error:", error);
        return res.status(500).json({ message: "Failed to delete post", success: false });
    }
};

export const getAllStoriesAdmin = async (_req, res) => {
    try {
        const stories = await Story.find()
            .sort({ createdAt: -1 })
            .populate({ path: "author", select: "username profilePicture" });
        return res.status(200).json({ success: true, stories });
    } catch (error) {
        console.error("getAllStoriesAdmin error:", error);
        return res.status(500).json({ message: "Failed to fetch stories", success: false });
    }
};

export const deleteStoryAdmin = async (req, res) => {
    try {
        const storyId = req.params.id;
        const story = await Story.findByIdAndDelete(storyId);
        if (!story) {
            return res.status(404).json({ message: "Story not found", success: false });
        }
        return res.status(200).json({
            message: "Story deleted by admin",
            success: true,
        });
    } catch (error) {
        console.error("deleteStoryAdmin error:", error);
        return res.status(500).json({ message: "Failed to delete story", success: false });
    }
};
