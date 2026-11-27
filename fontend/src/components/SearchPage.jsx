import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import { ChevronRight, Loader2, Search, Users } from "lucide-react";
import axios from "axios";
import debounce from "lodash/debounce";

const SearchPage = () => {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!searchQuery.trim()) {
      setSearchResults([]);
      setLoading(false);
      return;
    }

    const controller = new AbortController();
    setLoading(true);

    const fetchUsers = async () => {
      try {
        const { data } = await axios.get(
          `http://localhost:8000/api/v1/user/search?username=${encodeURIComponent(searchQuery)}`,
          { signal: controller.signal, withCredentials: true }
        );
        setSearchResults(data.users || []);
      } catch (error) {
        if (error.name !== "AbortError" && error.code !== "ERR_CANCELED") {
          console.error("Error fetching users:", error);
        }
      } finally {
        setLoading(false);
      }
    };

    const debouncedFetch = debounce(fetchUsers, 250);
    debouncedFetch();

    return () => {
      controller.abort();
      debouncedFetch.cancel();
    };
  }, [searchQuery]);

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900">Discover People</h1>
        <p className="text-sm text-slate-500 mt-1">Search for friends and creators on Snapgram</p>
      </div>

      {/* Search Input */}
      <div className="relative mb-6">
        <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
        <input
          type="text"
          placeholder="Search by username..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full h-12 pl-11 pr-11 bg-white border border-slate-200/90 rounded-2xl shadow-xs text-sm text-slate-900 placeholder:text-slate-400 outline-none focus:border-pink-400 focus:ring-4 focus:ring-pink-500/10 transition-all"
        />
        {loading && (
          <Loader2 size={18} className="absolute right-4 top-1/2 -translate-y-1/2 text-pink-500 animate-spin" />
        )}
      </div>

      {/* Search Results */}
      {searchResults.length > 0 ? (
        <div className="bg-white border border-slate-200/80 rounded-2xl shadow-xs divide-y divide-slate-100 overflow-hidden">
          {searchResults.map((result) => (
            <div
              key={result._id}
              onClick={() => navigate(`/profile/${result._id}`)}
              className="flex items-center justify-between p-4 hover:bg-slate-50 cursor-pointer transition-colors group"
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <Avatar className="w-11 h-11 ring-2 ring-slate-100">
                  <AvatarImage src={result.profilePicture} alt={result.username} />
                  <AvatarFallback className="bg-gradient-to-br from-pink-100 to-violet-100 text-pink-700 font-bold text-xs">
                    {result.username?.slice(0, 2).toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <div className="min-w-0">
                  <h2 className="font-semibold text-sm text-slate-900 group-hover:text-pink-600 transition-colors truncate">
                    {result.username}
                  </h2>
                  <p className="text-xs text-slate-500 truncate">
                    {result.bio || "Snapgram user"}
                  </p>
                </div>
              </div>
              <ChevronRight size={18} className="text-slate-300 group-hover:text-pink-500 transition-colors shrink-0" />
            </div>
          ))}
        </div>
      ) : searchQuery.trim() && !loading ? (
        <div className="bg-white border border-slate-200/80 rounded-2xl p-10 text-center">
          <p className="text-slate-500 text-sm">No users found matching &ldquo;{searchQuery}&rdquo;</p>
        </div>
      ) : !searchQuery.trim() ? (
        <div className="bg-white border border-slate-200/80 rounded-2xl p-12 text-center flex flex-col items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-pink-50 text-pink-500 flex items-center justify-center">
            <Users size={22} />
          </div>
          <p className="text-slate-500 text-sm">Start typing a username above to find people.</p>
        </div>
      ) : null}
    </div>
  );
};

export default SearchPage;
