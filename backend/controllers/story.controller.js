import sharp from "sharp";
import cloudinary from "../utils/cloudinary.js";
import { Story } from "../models/story.model.js";

export const addStory = async (req, res) => {
    try {
        const { caption = "" } = req.body;
        const image = req.file;
        const authorId = req.id;

        if (!image) {
            return res.status(400).json({ message: "Story image is required", success: false });
        }

        const optimizedImageBuffer = await sharp(image.buffer)
            .resize({ width: 1080, height: 1920, fit: "inside" })
            .toFormat("jpeg", { quality: 82 })
            .toBuffer();

        const fileUri = `data:image/jpeg;base64,${optimizedImageBuffer.toString("base64")}`;
        const cloudResponse = await cloudinary.uploader.upload(fileUri);

        const story = await Story.create({
            author: authorId,
            image: cloudResponse.secure_url,
            caption,
        });

        await story.populate({ path: "author", select: "username profilePicture" });

        return res.status(201).json({
            message: "Story added!",
            story,
            success: true,
        });
    } catch (error) {
        console.error("Add story error:", error);
        return res.status(500).json({ message: "Failed to add story", success: false });
    }
};

export const getAllStories = async (_req, res) => {
    try {
        const stories = await Story.find()
            .sort({ createdAt: -1 })
            .populate({ path: "author", select: "username profilePicture" });

        return res.status(200).json({
            stories,
            success: true,
        });
    } catch (error) {
        console.error("Get stories error:", error);
        return res.status(500).json({ message: "Failed to fetch stories", success: false });
    }
};
