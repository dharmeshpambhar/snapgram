import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import axios from "axios";

const SuggestedUsers = () => {
    const [suggestedUsers, setSuggestedUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchSuggestedUsers = async () => {
            setLoading(true);
            setError(null);

            try {
                const res = await axios.get(`http://localhost:8000/api/v1/user/suggested`, {
                    withCredentials: true,
                });

                if (res.data.success) {
                    setSuggestedUsers(res.data.users);
                } else {
                    setError("Failed to load suggestions.");
                }
            } catch (err) {
                console.error("Error fetching suggested users:", err);
                setError("Could not fetch suggested users.");
            } finally {
                setLoading(false);
            }
        };

        fetchSuggestedUsers();
    }, []);

    return (
        <div className="bg-white dark:bg-slate-900/90 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs p-4">
            <div className="flex items-center justify-between mb-4">
                <h2 className="font-bold text-sm text-slate-800 dark:text-white">Suggested for you</h2>
                <Link to="/explore" className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 hover:underline">
                    See All
                </Link>
            </div>

            {loading && (
                <div className="space-y-3">
                    {[1, 2, 3].map((n) => (
                        <div key={n} className="flex items-center gap-3 animate-pulse">
                            <div className="w-10 h-10 rounded-full bg-slate-200" />
                            <div className="flex-1 space-y-1.5">
                                <div className="h-3 w-24 bg-slate-200 rounded" />
                                <div className="h-2.5 w-32 bg-slate-100 rounded" />
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {error && <p className="text-rose-500 text-xs">{error}</p>}

            {!loading && !error && (!suggestedUsers || suggestedUsers.length === 0) && (
                <p className="text-slate-400 text-xs text-center py-4">No suggestions available yet.</p>
            )}

            {!loading && !error && suggestedUsers.length > 0 && (
                <div className="space-y-3.5">
                    {suggestedUsers.slice(0, 6).map((user) => (
                        <div key={user._id} className="flex items-center justify-between gap-2">
                            <Link to={`/profile/${user?._id}`} className="flex items-center gap-3 min-w-0 group">
                                <Avatar className="w-10 h-10 ring-1 ring-slate-200">
                                    <AvatarImage
                                        src={user?.profilePicture || ""}
                                        alt={user?.username || "User avatar"}
                                    />
                                    <AvatarFallback className="bg-gradient-to-br from-slate-100 to-slate-200 text-slate-700 text-xs font-bold">
                                        {user?.username?.slice(0, 2).toUpperCase() || "?"}
                                    </AvatarFallback>
                                </Avatar>
                                <div className="min-w-0">
                                    <h3 className="font-semibold text-sm text-slate-900 truncate group-hover:text-pink-600 transition-colors">
                                        {user?.username || "Unknown User"}
                                    </h3>
                                    <p className="text-slate-400 text-xs truncate">
                                        {user?.bio || "New to Snapgram"}
                                    </p>
                                </div>
                            </Link>
                            <Link
                                to={`/profile/${user?._id}`}
                                className="text-xs font-semibold px-3 py-1.5 rounded-full bg-slate-100 hover:bg-pink-50 text-slate-700 hover:text-pink-600 transition-colors shrink-0"
                            >
                                View
                            </Link>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default SuggestedUsers;
