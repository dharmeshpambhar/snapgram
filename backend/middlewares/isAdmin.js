import { User } from "../models/user.model.js";

const isAdmin = async (req, res, next) => {
    try {
        const user = await User.findById(req.id).select("role");
        if (!user || user.role !== "admin") {
            return res.status(403).json({
                message: "Access denied. Admin privileges required.",
                success: false,
            });
        }
        next();
    } catch (error) {
        console.error("isAdmin error:", error);
        return res.status(500).json({ message: "Authorization error", success: false });
    }
};

export default isAdmin;
