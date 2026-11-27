import React, { useState } from 'react'
import Posts from './Posts'
import StoriesBar from './StoriesBar'
import { LayoutGrid, List } from 'lucide-react'

const TOPIC_TAGS = ["All", "Photography", "Travel", "Design", "Tech", "Food"];

const Feed = () => {
  const [viewMode, setViewMode] = useState("stream"); // "stream" | "bento"
  const [activeTopic, setActiveTopic] = useState("All");

  return (
    <div className="flex flex-col gap-5">
      {/* Interactive 24h Stories Strip */}
      <StoriesBar />

      {/* Unique Snapgram Feed Controls: Topic Filter + Stream/Bento View Toggle */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          {TOPIC_TAGS.map((tag) => (
            <button
              key={tag}
              type="button"
              onClick={() => setActiveTopic(tag)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer shrink-0 ${
                activeTopic === tag
                  ? "snap-gradient-btn text-white shadow-sm"
                  : "bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:border-emerald-400"
              }`}
            >
              {tag === "All" ? "For You" : `#${tag}`}
            </button>
          ))}
        </div>

        <div className="flex items-center bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-xl p-1 shadow-xs">
          <button
            type="button"
            onClick={() => setViewMode("stream")}
            className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold cursor-pointer transition ${
              viewMode === "stream"
                ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400"
                : "text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
            }`}
          >
            <List size={14} />
            Stream
          </button>
          <button
            type="button"
            onClick={() => setViewMode("bento")}
            className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold cursor-pointer transition ${
              viewMode === "bento"
                ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400"
                : "text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
            }`}
          >
            <LayoutGrid size={14} />
            Bento
          </button>
        </div>
      </div>

      <Posts viewMode={viewMode} activeTopic={activeTopic} />
    </div>
  )
}

export default Feed
