import mongoose from "mongoose";

const storySchema = new mongoose.Schema({
    author: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    image: { type: String, required: true },
    caption: { type: String, default: "" },
    createdAt: { type: Date, default: Date.now, expires: 86400 }, // Auto-deletes after 24 hours
});

export const Story = mongoose.model("Story", storySchema);
