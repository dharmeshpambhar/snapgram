import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import dotenv from "dotenv";
import { User } from "./models/user.model.js";
import { Post } from "./models/post.model.js";
import { Comment } from "./models/comment.model.js";
import { Story } from "./models/story.model.js";

dotenv.config();

const demoUsers = [
  {
    username: "aria_luxe",
    email: "aria@snapgram.com",
    password: "password123",
    gender: "female",
    bio: "Visual storyteller & architectural photographer. Chasing golden hour across cities. #Photography #Minimal",
    profilePicture: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=300&h=300&fit=crop",
  },
  {
    username: "kai_wanderer",
    email: "kai@snapgram.com",
    password: "password123",
    gender: "male",
    bio: "Mountain trails, misty mornings & analog film. Currently exploring the Alps. #Travel #Nature",
    profilePicture: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=300&h=300&fit=crop",
  },
  {
    username: "nova_studio",
    email: "nova@snapgram.com",
    password: "password123",
    gender: "female",
    bio: "UI/UX Designer & 3D artist crafting futuristic digital spaces. #Design #Tech",
    profilePicture: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=300&h=300&fit=crop",
  },
  {
    username: "leo_codes",
    email: "leo@snapgram.com",
    password: "password123",
    gender: "male",
    bio: "Full-stack builder, mechanical keyboard nerd & espresso enthusiast. #Tech #Design",
    profilePicture: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=300&h=300&fit=crop",
  },
  {
    username: "maya_eats",
    email: "maya@snapgram.com",
    password: "password123",
    gender: "female",
    bio: "Artisan baker & street food hunter. Sharing recipes and cozy cafe corners. #Food #Lifestyle",
    profilePicture: "https://images.unsplash.com/photo-1517841905240-472988babdf9?w=300&h=300&fit=crop",
  },
  {
    username: "zayn_frames",
    email: "zayn@snapgram.com",
    password: "password123",
    gender: "male",
    bio: "Night street photography & neon reflections. Tokyo to New York. #Photography #Night",
    profilePicture: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=300&h=300&fit=crop",
  },
];

const demoPosts = [
  {
    authorIndex: 0,
    caption: "Concrete geometry meeting morning sunlight. Sometimes simplicity says everything. #Photography #Minimal #Design",
    image: "https://images.unsplash.com/photo-1513694203232-719a280e022f?w=900&fit=crop",
  },
  {
    authorIndex: 1,
    caption: "Woke up above the clouds at 5:30 AM. Worth every steep step. #Travel #Nature #Photography",
    image: "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=900&fit=crop",
  },
  {
    authorIndex: 2,
    caption: "New desk setup for late-night design sprints. Clean lines, calm mind. #Design #Tech",
    image: "https://images.unsplash.com/photo-1593642632559-0c6d3fc62b89?w=900&fit=crop",
  },
  {
    authorIndex: 5,
    caption: "Rain-soaked neon streets after midnight. My favorite canvas. #Photography #Travel",
    image: "https://images.unsplash.com/photo-1514565131-fce0801e5785?w=900&fit=crop",
  },
  {
    authorIndex: 4,
    caption: "Freshly pulled espresso & warm croissants to start the weekend right. #Food #Lifestyle",
    image: "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=900&fit=crop",
  },
  {
    authorIndex: 3,
    caption: "Building something new with React & AI. Coffee levels: critical. #Tech #Design",
    image: "https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=900&fit=crop",
  },
  {
    authorIndex: 1,
    caption: "Emerald waters hidden deep in the valley. Nature never rushes, yet everything is accomplished. #Travel #Nature",
    image: "https://images.unsplash.com/photo-1501785888041-af3ef285b470?w=900&fit=crop",
  },
  {
    authorIndex: 0,
    caption: "Warm shadows and quiet corners. Golden hour hits different indoors. #Photography #Minimal",
    image: "https://images.unsplash.com/photo-1507652313519-d4e9174996dd?w=900&fit=crop",
  },
];

async function seed() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("Connected to MongoDB for seeding...");

    const createdUsers = [];
    for (const u of demoUsers) {
      let existing = await User.findOne({ email: u.email });
      if (!existing) {
        const hashedPassword = await bcrypt.hash(u.password, 10);
        existing = await User.create({
          ...u,
          password: hashedPassword,
        });
        console.log(`Created user: ${u.username}`);
      } else {
        console.log(`User already exists: ${u.username}`);
      }
      createdUsers.push(existing);
    }

    // Link followers/following among demo users if not already linked
    for (let i = 0; i < createdUsers.length; i++) {
      const user = createdUsers[i];
      const nextUser = createdUsers[(i + 1) % createdUsers.length];
      const prevUser = createdUsers[(i + 2) % createdUsers.length];
      if (!user.following.includes(nextUser._id)) user.following.push(nextUser._id);
      if (!user.following.includes(prevUser._id)) user.following.push(prevUser._id);
      if (!nextUser.followers.includes(user._id)) nextUser.followers.push(user._id);
      if (!prevUser.followers.includes(user._id)) prevUser.followers.push(user._id);
    }
    await Promise.all(createdUsers.map((u) => u.save()));

    // Create demo posts if fewer than 6 posts exist
    const existingPostCount = await Post.countDocuments();
    if (existingPostCount < 6) {
      for (let i = 0; i < demoPosts.length; i++) {
        const p = demoPosts[i];
        const author = createdUsers[p.authorIndex];
        const likers = [
          createdUsers[(p.authorIndex + 1) % createdUsers.length]._id,
          createdUsers[(p.authorIndex + 2) % createdUsers.length]._id,
          createdUsers[(p.authorIndex + 3) % createdUsers.length]._id,
        ];

        const post = await Post.create({
          caption: p.caption,
          image: p.image,
          author: author._id,
          likes: likers,
        });

        // Add a sample comment
        const commenter = createdUsers[(p.authorIndex + 1) % createdUsers.length];
        const comment = await Comment.create({
          text: i % 2 === 0 ? "Absolutely stunning shot! 🔥" : "Love the vibes on this one ✨",
          author: commenter._id,
          post: post._id,
        });
        post.comments.push(comment._id);
        await post.save();

        author.posts.push(post._id);
        await author.save();
        console.log(`Created post by ${author.username}`);
      }
    } else {
      console.log(`Database already has ${existingPostCount} posts, skipping post creation.`);
    }

    // Seed sample stories if none exist
    const existingStoryCount = await Story.countDocuments();
    if (existingStoryCount === 0) {
      const sampleStories = [
        {
          author: createdUsers[0]._id,
          image: "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=900&fit=crop",
          caption: "Morning mist over the valley ✨",
        },
        {
          author: createdUsers[1]._id,
          image: "https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?w=900&fit=crop",
          caption: "Chasing sunrises at 3,000m 🏔️",
        },
        {
          author: createdUsers[2]._id,
          image: "https://images.unsplash.com/photo-1518770660439-4636190af475?w=900&fit=crop",
          caption: "Late night hardware & UI experiments ⚡",
        },
        {
          author: createdUsers[4]._id,
          image: "https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=900&fit=crop",
          caption: "First pour of the day ☕",
        },
      ];
      await Story.insertMany(sampleStories);
      console.log("Created 4 sample stories.");
    }

    // Seed admin user if not exists
    const existingAdmin = await User.findOne({ email: "admin@snapgram.com" });
    if (!existingAdmin) {
      const adminPassword = await bcrypt.hash("admin123", 10);
      await User.create({
        username: "snapgram_admin",
        email: "admin@snapgram.com",
        password: adminPassword,
        role: "admin",
        gender: "other",
        bio: "Snapgram Platform Administrator",
        profilePicture: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=300&h=300&fit=crop",
      });
      console.log("Created admin user: snapgram_admin (admin@snapgram.com)");
    } else if (existingAdmin.role !== "admin") {
      existingAdmin.role = "admin";
      await existingAdmin.save();
      console.log("Updated snapgram_admin role to admin.");
    }

    console.log("Seeding completed successfully!");
    process.exit(0);
  } catch (err) {
    console.error("Seed error:", err);
    process.exit(1);
  }
}

seed();
