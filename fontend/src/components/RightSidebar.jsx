import React from 'react';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';
import { useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import SuggestedUsers from './SuggestedUsers';
import { Sparkles, Wand2 } from 'lucide-react';

const RightSidebar = () => {
  const { user } = useSelector(store => store.auth);

  if (!user) return null;

  return (
    <aside className="sticky top-6 space-y-5">
      {/* Current User Card */}
      <div className="bg-white dark:bg-slate-900/90 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs p-4 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <Link to={`/profile/${user._id}`} className="shrink-0">
            <div className="story-ring rounded-full p-[2px]">
              <div className="bg-white dark:bg-slate-900 p-[1.5px] rounded-full">
                <Avatar className="w-11 h-11">
                  <AvatarImage src={user.profilePicture} alt="User Avatar" />
                  <AvatarFallback className="snap-gradient text-white font-bold text-xs">
                    {user.username?.slice(0, 2).toUpperCase() || 'U'}
                  </AvatarFallback>
                </Avatar>
              </div>
            </div>
          </Link>
          <div className="min-w-0">
            <h2 className="font-bold text-sm text-slate-900 dark:text-white truncate">
              <Link to={`/profile/${user._id}`} className="hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors">
                {user.username}
              </Link>
            </h2>
            <p className="text-slate-500 dark:text-slate-400 text-xs truncate">
              {user.bio || 'Snapgram creator'}
            </p>
          </div>
        </div>
        <Link
          to={`/profile/${user._id}`}
          className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 hover:underline shrink-0"
        >
          Profile
        </Link>
      </div>

      {/* Unique Daily Snap Challenge Widget */}
      <div className="rounded-2xl snap-gradient p-4 text-white shadow-md shadow-emerald-500/15 space-y-2.5">
        <div className="flex items-center justify-between">
          <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider bg-white/20 px-2.5 py-0.5 rounded-full">
            <Sparkles size={12} />
            Daily Snap Prompt
          </span>
        </div>
        <h3 className="font-bold text-sm leading-snug">
          &ldquo;Golden Hour Shadows &amp; Reflections&rdquo;
        </h3>
        <p className="text-xs text-white/85">
          Edit your shot in Creator Studio with the Golden Hour preset and share!
        </p>
        <Link
          to="/studio"
          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-white text-slate-900 text-xs font-bold hover:scale-105 transition-transform"
        >
          <Wand2 size={13} className="text-emerald-600" />
          Open Photo Studio
        </Link>
      </div>

      {/* Suggested Users Section */}
      <SuggestedUsers />
    </aside>
  );
};

export default RightSidebar;
