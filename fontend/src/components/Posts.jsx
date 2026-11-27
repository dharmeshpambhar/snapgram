import React, { useMemo } from 'react';
import Post from './Post';
import { useSelector } from 'react-redux';
import { Camera } from 'lucide-react';

const Posts = ({ viewMode = "stream", activeTopic = "All" }) => {
  const { posts } = useSelector(store => store.post) || { posts: [] };

  const filteredPosts = useMemo(() => {
    if (!Array.isArray(posts)) return [];
    if (activeTopic === "All") return posts;
    const tag = activeTopic.toLowerCase();
    return posts.filter(
      (p) =>
        p.caption?.toLowerCase().includes(tag) ||
        p.author?.username?.toLowerCase().includes(tag)
    );
  }, [posts, activeTopic]);

  if (filteredPosts.length === 0) {
    return (
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs p-12 text-center flex flex-col items-center gap-3">
        <div className="w-14 h-14 rounded-2xl bg-emerald-500/10 text-emerald-500 flex items-center justify-center">
          <Camera size={26} />
        </div>
        <h3 className="font-bold text-slate-900 dark:text-white text-lg">No posts found</h3>
        <p className="text-slate-500 dark:text-slate-400 text-sm max-w-xs">
          {activeTopic === "All"
            ? "Click Create or open Studio in the sidebar to share your first photo!"
            : `No posts tagged with #${activeTopic} yet.`}
        </p>
      </div>
    );
  }

  return (
    <div
      className={
        viewMode === "bento"
          ? "grid grid-cols-1 sm:grid-cols-2 gap-5 pb-8"
          : "flex flex-col gap-6 max-w-[540px] mx-auto w-full pb-8"
      }
    >
      {filteredPosts.map(post => (
        <Post key={post._id} post={post} compact={viewMode === "bento"} />
      ))}
    </div>
  );
};

export default Posts;
