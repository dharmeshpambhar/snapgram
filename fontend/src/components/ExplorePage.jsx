import React, { useEffect, useMemo, useState } from "react";
import { useSelector } from "react-redux";
import { Link } from "react-router-dom";
import axios from "axios";
import { Compass, Flame, Heart, MessageCircle, Sparkles, X } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import { useGetAllPost } from "@/hooks/useGetAllPost";

const TOPICS = ["All", "Photography", "Travel", "Design", "Tech", "Food", "Minimal"];

const ExplorePage = () => {
  useGetAllPost();
  const { posts } = useSelector((store) => store.post);
  const [selectedTopic, setSelectedTopic] = useState("All");
  const [creators, setCreators] = useState([]);
  const [lightboxPost, setLightboxPost] = useState(null);

  useEffect(() => {
    const fetchCreators = async () => {
      try {
        const res = await axios.get("http://localhost:8000/api/v1/user/suggested", {
          withCredentials: true,
        });
        if (res.data.success) setCreators(res.data.users || []);
      } catch (err) {
        console.error(err);
      }
    };
    fetchCreators();
  }, []);

  const filteredPosts = useMemo(() => {
    if (!Array.isArray(posts)) return [];
    if (selectedTopic === "All") return posts;
    const tag = selectedTopic.toLowerCase();
    return posts.filter(
      (p) =>
        p.caption?.toLowerCase().includes(tag) ||
        p.author?.username?.toLowerCase().includes(tag)
    );
  }, [posts, selectedTopic]);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 space-y-8">
      {/* Header Banner */}
      <div className="rounded-3xl snap-gradient p-6 sm:p-8 text-white shadow-lg shadow-emerald-500/15 relative overflow-hidden">
        <div className="absolute inset-0 bg-black/10" />
        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/20 backdrop-blur-md text-xs font-semibold mb-2">
              <Compass size={13} />
              Snapgram Discovery
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold">Explore Trending Moments</h1>
            <p className="text-white/85 text-sm mt-1">
              Curated photography, creators, and visual stories by topic.
            </p>
          </div>
          <Link
            to="/studio"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-white text-slate-900 font-bold text-sm shadow-md hover:scale-105 transition-transform w-fit"
          >
            <Sparkles size={16} className="text-emerald-600" />
            Open Creator Studio
          </Link>
        </div>
      </div>

      {/* Featured Creators */}
      {creators.length > 0 && (
        <section className="space-y-3">
          <div className="flex items-center gap-2">
            <Flame size={18} className="text-emerald-500" />
            <h2 className="font-bold text-base text-slate-900 dark:text-white">Featured Creators</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {creators.slice(0, 6).map((c) => (
              <Link
                key={c._id}
                to={`/profile/${c._id}`}
                className="bg-white dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-4 flex items-center gap-3.5 hover:border-emerald-400 dark:hover:border-emerald-500/60 hover:shadow-md transition-all group"
              >
                <div className="story-ring rounded-full p-[2px] shrink-0">
                  <div className="bg-white dark:bg-slate-900 p-[1.5px] rounded-full">
                    <Avatar className="w-12 h-12">
                      <AvatarImage src={c.profilePicture} alt={c.username} />
                      <AvatarFallback className="bg-emerald-100 text-emerald-700 font-bold text-xs">
                        {c.username?.slice(0, 2).toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                  </div>
                </div>
                <div className="min-w-0 flex-1">
                  <h3 className="font-bold text-sm text-slate-900 dark:text-white group-hover:text-emerald-600 dark:group-hover:text-emerald-400 truncate">
                    @{c.username}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2 mt-0.5">
                    {c.bio || "Snapgram creator"}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Topic Filter Pills */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        {TOPICS.map((topic) => (
          <button
            key={topic}
            type="button"
            onClick={() => setSelectedTopic(topic)}
            className={`px-4 py-2 rounded-full text-xs font-semibold transition-all cursor-pointer shrink-0 ${
              selectedTopic === topic
                ? "snap-gradient-btn text-white shadow-md shadow-emerald-500/20"
                : "bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:border-emerald-400"
            }`}
          >
            {topic === "All" ? "All Moments" : `#${topic}`}
          </button>
        ))}
      </div>

      {/* Bento Masonry Discovery Grid */}
      {filteredPosts.length > 0 ? (
        <div className="columns-1 sm:columns-2 lg:columns-3 gap-4 space-y-4">
          {filteredPosts.map((post) => (
            <div
              key={post._id}
              onClick={() => setLightboxPost(post)}
              className="break-inside-avoid relative group rounded-2xl overflow-hidden bg-slate-100 dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 cursor-pointer shadow-xs hover:shadow-xl transition-all"
            >
              <img
                src={post.image}
                alt={post.caption || "Explore post"}
                className="w-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-200 p-4 flex flex-col justify-between">
                <div className="flex items-center gap-2">
                  <Avatar className="w-7 h-7 ring-1 ring-white/50">
                    <AvatarImage src={post.author?.profilePicture} />
                    <AvatarFallback className="text-[10px] bg-emerald-600 text-white">
                      {post.author?.username?.slice(0, 2).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  <span className="text-white text-xs font-semibold">
                    @{post.author?.username}
                  </span>
                </div>
                <div className="space-y-2">
                  <p className="text-white/90 text-xs line-clamp-2">{post.caption}</p>
                  <div className="flex items-center gap-4 text-white text-xs font-bold">
                    <span className="flex items-center gap-1">
                      <Heart size={14} className="fill-rose-500 text-rose-500" />
                      {post.likes?.length || 0}
                    </span>
                    <span className="flex items-center gap-1">
                      <MessageCircle size={14} />
                      {post.comments?.length || 0}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-12 text-center">
          <p className="text-slate-500 dark:text-slate-400 text-sm">
            No posts found for #{selectedTopic}. Try another topic!
          </p>
        </div>
      )}

      {/* Lightbox Modal */}
      {lightboxPost && (
        <div
          onClick={() => setLightboxPost(null)}
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white dark:bg-slate-900 rounded-3xl max-w-3xl w-full overflow-hidden shadow-2xl border border-slate-200 dark:border-slate-800 grid grid-cols-1 md:grid-cols-2"
          >
            <img
              src={lightboxPost.image}
              alt="Preview"
              className="w-full h-72 md:h-[420px] object-cover bg-black"
            />
            <div className="p-6 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-4">
                  <Link
                    to={`/profile/${lightboxPost.author?._id}`}
                    className="flex items-center gap-2.5"
                  >
                    <Avatar className="w-9 h-9">
                      <AvatarImage src={lightboxPost.author?.profilePicture} />
                      <AvatarFallback>U</AvatarFallback>
                    </Avatar>
                    <span className="font-bold text-sm text-slate-900 dark:text-white">
                      @{lightboxPost.author?.username}
                    </span>
                  </Link>
                  <button
                    type="button"
                    onClick={() => setLightboxPost(null)}
                    className="p-1.5 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 cursor-pointer"
                  >
                    <X size={18} />
                  </button>
                </div>
                <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                  {lightboxPost.caption}
                </p>
              </div>
              <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-sm text-slate-500">
                <span className="flex items-center gap-1.5 font-semibold text-rose-500">
                  <Heart size={16} className="fill-rose-500" /> {lightboxPost.likes?.length || 0} likes
                </span>
                <Link
                  to={`/profile/${lightboxPost.author?._id}`}
                  className="text-emerald-600 dark:text-emerald-400 font-semibold hover:underline"
                >
                  View Creator Profile →
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ExplorePage;
