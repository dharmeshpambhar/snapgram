import React, { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { Link } from "react-router-dom";
import axios from "axios";
import { toast } from "sonner";
import {
  BarChart3,
  Clock,
  FileImage,
  Heart,
  Loader2,
  MessageCircle,
  Search,
  Shield,
  ShieldAlert,
  ShieldCheck,
  Trash2,
  UserCog,
  Users,
} from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import { Badge } from "./ui/badge";
import { Button } from "./ui/button";

const AdminPanel = () => {
  const { user } = useSelector((store) => store.auth);
  const [activeTab, setActiveTab] = useState("overview"); // "overview" | "users" | "posts" | "stories"
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalPosts: 0,
    totalComments: 0,
    totalStories: 0,
    totalLikes: 0,
  });
  const [users, setUsers] = useState([]);
  const [posts, setPosts] = useState([]);
  const [stories, setStories] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    if (user?.role !== "admin") {
      setLoading(false);
      return;
    }

    const fetchAdminData = async () => {
      try {
        setLoading(true);
        const [statsRes, usersRes, postsRes, storiesRes] = await Promise.all([
          axios.get("http://localhost:8000/api/v1/admin/stats", { withCredentials: true }),
          axios.get("http://localhost:8000/api/v1/admin/users", { withCredentials: true }),
          axios.get("http://localhost:8000/api/v1/admin/posts", { withCredentials: true }),
          axios.get("http://localhost:8000/api/v1/admin/stories", { withCredentials: true }),
        ]);

        if (statsRes.data.success) setStats(statsRes.data.stats);
        if (usersRes.data.success) setUsers(usersRes.data.users || []);
        if (postsRes.data.success) setPosts(postsRes.data.posts || []);
        if (storiesRes.data.success) setStories(storiesRes.data.stories || []);
      } catch (error) {
        toast.error(error?.response?.data?.message || "Failed to load admin data");
      } finally {
        setLoading(false);
      }
    };

    fetchAdminData();
  }, [user]);

  const handleToggleRole = async (targetUser) => {
    try {
      const res = await axios.patch(
        `http://localhost:8000/api/v1/admin/users/${targetUser._id}/role`,
        {},
        { withCredentials: true }
      );
      if (res.data.success) {
        setUsers((prev) =>
          prev.map((u) => (u._id === targetUser._id ? { ...u, role: res.data.user.role } : u))
        );
        toast.success(res.data.message);
      }
    } catch (error) {
      toast.error(error?.response?.data?.message || "Failed to update role");
    }
  };

  const handleDeleteUser = async (targetUser) => {
    try {
      const res = await axios.delete(
        `http://localhost:8000/api/v1/admin/users/${targetUser._id}`,
        { withCredentials: true }
      );
      if (res.data.success) {
        setUsers((prev) => prev.filter((u) => u._id !== targetUser._id));
        setPosts((prev) => prev.filter((p) => p.author?._id !== targetUser._id));
        setStories((prev) => prev.filter((s) => s.author?._id !== targetUser._id));
        setStats((s) => ({ ...s, totalUsers: Math.max(0, s.totalUsers - 1) }));
        toast.success(res.data.message);
      }
    } catch (error) {
      toast.error(error?.response?.data?.message || "Failed to delete user");
    }
  };

  const handleDeletePost = async (postId) => {
    try {
      const res = await axios.delete(
        `http://localhost:8000/api/v1/admin/posts/${postId}`,
        { withCredentials: true }
      );
      if (res.data.success) {
        setPosts((prev) => prev.filter((p) => p._id !== postId));
        setStats((s) => ({ ...s, totalPosts: Math.max(0, s.totalPosts - 1) }));
        toast.success(res.data.message);
      }
    } catch (error) {
      toast.error(error?.response?.data?.message || "Failed to delete post");
    }
  };

  const handleDeleteStory = async (storyId) => {
    try {
      const res = await axios.delete(
        `http://localhost:8000/api/v1/admin/stories/${storyId}`,
        { withCredentials: true }
      );
      if (res.data.success) {
        setStories((prev) => prev.filter((s) => s._id !== storyId));
        setStats((s) => ({ ...s, totalStories: Math.max(0, s.totalStories - 1) }));
        toast.success(res.data.message);
      }
    } catch (error) {
      toast.error(error?.response?.data?.message || "Failed to delete story");
    }
  };

  if (user?.role !== "admin") {
    return (
      <div className="max-w-lg mx-auto px-4 py-16 text-center">
        <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-8 shadow-xs space-y-4">
          <div className="w-14 h-14 mx-auto rounded-2xl bg-rose-500/10 text-rose-500 flex items-center justify-center">
            <ShieldAlert size={28} />
          </div>
          <h1 className="text-xl font-bold text-slate-900 dark:text-white">Admin Access Required</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            You do not have administrator permissions to view this dashboard.
          </p>
          <Link to="/">
            <Button className="rounded-xl snap-gradient-btn text-white font-semibold cursor-pointer">
              Back to Home
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  const filteredUsers = users.filter(
    (u) =>
      u.username?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      u.email?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const filteredPosts = posts.filter(
    (p) =>
      p.caption?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.author?.username?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const tabs = [
    { id: "overview", label: "Overview", icon: BarChart3 },
    { id: "users", label: `Users (${users.length})`, icon: Users },
    { id: "posts", label: `Posts (${posts.length})`, icon: FileImage },
    { id: "stories", label: `Stories (${stories.length})`, icon: Clock },
  ];

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 space-y-6">
      {/* Admin Header */}
      <div className="rounded-3xl snap-gradient p-6 sm:p-8 text-white shadow-lg shadow-emerald-500/15 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center">
            <Shield size={24} />
          </div>
          <div>
            <span className="text-xs font-bold uppercase tracking-wider bg-white/20 px-2.5 py-0.5 rounded-full">
              Admin Control Center
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold mt-1">Snapgram Admin Panel</h1>
          </div>
        </div>
        <div className="text-sm text-white/90 font-medium">
          Signed in as <span className="font-bold">@{user?.username}</span>
        </div>
      </div>

      {/* Navigation Tabs + Search */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition cursor-pointer shrink-0 ${
                  active
                    ? "snap-gradient-btn text-white shadow-sm"
                    : "bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:border-emerald-400"
                }`}
              >
                <Icon size={15} />
                {tab.label}
              </button>
            );
          })}
        </div>

        {(activeTab === "users" || activeTab === "posts") && (
          <div className="relative w-full sm:w-64">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder={`Search ${activeTab}...`}
              className="w-full h-9 pl-9 pr-3 text-xs rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 outline-none focus:border-emerald-400"
            />
          </div>
        )}
      </div>

      {loading ? (
        <div className="py-20 flex flex-col items-center justify-center gap-3 text-slate-500">
          <Loader2 className="w-8 h-8 animate-spin text-emerald-500" />
          <p className="text-sm font-medium">Loading admin dashboard...</p>
        </div>
      ) : (
        <>
          {/* OVERVIEW TAB */}
          {activeTab === "overview" && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                  { label: "Total Users", value: stats.totalUsers, icon: Users, color: "text-emerald-500 bg-emerald-500/10" },
                  { label: "Total Posts", value: stats.totalPosts, icon: FileImage, color: "text-cyan-500 bg-cyan-500/10" },
                  { label: "Active 24h Stories", value: stats.totalStories, icon: Clock, color: "text-indigo-500 bg-indigo-500/10" },
                  { label: "Total Likes & Comments", value: stats.totalLikes + stats.totalComments, icon: Heart, color: "text-rose-500 bg-rose-500/10" },
                ].map((card) => {
                  const Icon = card.icon;
                  return (
                    <div
                      key={card.label}
                      className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-5 shadow-xs flex items-center justify-between"
                    >
                      <div>
                        <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                          {card.label}
                        </p>
                        <p className="text-2xl font-extrabold text-slate-900 dark:text-white mt-1">
                          {card.value}
                        </p>
                      </div>
                      <div className={`w-11 h-11 rounded-2xl flex items-center justify-center ${card.color}`}>
                        <Icon size={20} />
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Recent Members */}
              <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/80 dark:border-slate-800 p-6">
                <h2 className="font-bold text-base text-slate-900 dark:text-white mb-4">
                  Recent Platform Members
                </h2>
                <div className="divide-y divide-slate-100 dark:divide-slate-800">
                  {users.slice(0, 6).map((u) => (
                    <div key={u._id} className="py-3 flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <Avatar className="w-10 h-10">
                          <AvatarImage src={u.profilePicture} />
                          <AvatarFallback className="bg-emerald-100 text-emerald-700 font-bold text-xs">
                            {u.username?.slice(0, 2).toUpperCase()}
                          </AvatarFallback>
                        </Avatar>
                        <div className="min-w-0">
                          <Link
                            to={`/profile/${u._id}`}
                            className="font-semibold text-sm text-slate-900 dark:text-white hover:text-emerald-600 truncate block"
                          >
                            @{u.username}
                          </Link>
                          <p className="text-xs text-slate-400 truncate">{u.email}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3 shrink-0">
                        <Badge
                          variant="secondary"
                          className={
                            u.role === "admin"
                              ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400"
                              : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300"
                          }
                        >
                          {u.role || "user"}
                        </Badge>
                        <span className="text-xs text-slate-400 hidden sm:inline">
                          {u.posts?.length || 0} posts
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* USERS TAB */}
          {activeTab === "users" && (
            <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/80 dark:border-slate-800 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-slate-50 dark:bg-slate-800/60 text-xs uppercase text-slate-500">
                    <tr>
                      <th className="px-5 py-3.5">User</th>
                      <th className="px-5 py-3.5">Email</th>
                      <th className="px-5 py-3.5">Role</th>
                      <th className="px-5 py-3.5">Posts</th>
                      <th className="px-5 py-3.5">Followers</th>
                      <th className="px-5 py-3.5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {filteredUsers.map((u) => (
                      <tr key={u._id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/30">
                        <td className="px-5 py-3.5">
                          <Link to={`/profile/${u._id}`} className="flex items-center gap-3">
                            <Avatar className="w-9 h-9">
                              <AvatarImage src={u.profilePicture} />
                              <AvatarFallback className="text-xs font-bold">
                                {u.username?.slice(0, 2).toUpperCase()}
                              </AvatarFallback>
                            </Avatar>
                            <span className="font-semibold text-slate-900 dark:text-white">
                              @{u.username}
                            </span>
                          </Link>
                        </td>
                        <td className="px-5 py-3.5 text-slate-500 dark:text-slate-400 text-xs">
                          {u.email}
                        </td>
                        <td className="px-5 py-3.5">
                          <Badge
                            variant="secondary"
                            className={
                              u.role === "admin"
                                ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400"
                                : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300"
                            }
                          >
                            {u.role || "user"}
                          </Badge>
                        </td>
                        <td className="px-5 py-3.5 text-slate-600 dark:text-slate-300">
                          {u.posts?.length || 0}
                        </td>
                        <td className="px-5 py-3.5 text-slate-600 dark:text-slate-300">
                          {u.followers?.length || 0}
                        </td>
                        <td className="px-5 py-3.5 text-right">
                          <div className="flex items-center justify-end gap-2">
                            <Button
                              size="sm"
                              variant="outline"
                              disabled={u._id === user?._id}
                              onClick={() => handleToggleRole(u)}
                              className="h-8 rounded-xl text-xs cursor-pointer gap-1"
                            >
                              {u.role === "admin" ? (
                                <>
                                  <UserCog size={13} /> Demote
                                </>
                              ) : (
                                <>
                                  <ShieldCheck size={13} /> Make Admin
                                </>
                              )}
                            </Button>
                            <Button
                              size="sm"
                              variant="ghost"
                              disabled={u._id === user?._id}
                              onClick={() => handleDeleteUser(u)}
                              className="h-8 rounded-xl text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 cursor-pointer"
                            >
                              <Trash2 size={14} />
                            </Button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* POSTS TAB */}
          {activeTab === "posts" && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {filteredPosts.map((p) => (
                <div
                  key={p._id}
                  className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 overflow-hidden shadow-xs flex flex-col justify-between"
                >
                  <div>
                    <img src={p.image} alt="Post" className="w-full h-48 object-cover bg-slate-100" />
                    <div className="p-4 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-xs text-slate-900 dark:text-white">
                          @{p.author?.username || "Unknown"}
                        </span>
                        <div className="flex items-center gap-3 text-xs text-slate-500">
                          <span className="flex items-center gap-1">
                            <Heart size={13} className="text-rose-500" /> {p.likes?.length || 0}
                          </span>
                          <span className="flex items-center gap-1">
                            <MessageCircle size={13} /> {p.comments?.length || 0}
                          </span>
                        </div>
                      </div>
                      <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-2">
                        {p.caption || "No caption"}
                      </p>
                    </div>
                  </div>
                  <div className="px-4 pb-4">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleDeletePost(p._id)}
                      className="w-full rounded-xl text-rose-600 border-rose-200 dark:border-rose-900/50 hover:bg-rose-50 dark:hover:bg-rose-950/40 cursor-pointer gap-1.5"
                    >
                      <Trash2 size={14} /> Delete Post
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* STORIES TAB */}
          {activeTab === "stories" && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {stories.length === 0 ? (
                <div className="col-span-full bg-white dark:bg-slate-900 rounded-2xl p-10 text-center text-slate-500 text-sm">
                  No active 24h stories right now.
                </div>
              ) : (
                stories.map((s) => (
                  <div
                    key={s._id}
                    className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 overflow-hidden shadow-xs flex flex-col justify-between"
                  >
                    <div>
                      <img src={s.image} alt="Story" className="w-full h-56 object-cover bg-black" />
                      <div className="p-3.5">
                        <p className="font-bold text-xs text-slate-900 dark:text-white">
                          @{s.author?.username || "Unknown"}
                        </p>
                        <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2 mt-1">
                          {s.caption || "No caption"}
                        </p>
                      </div>
                    </div>
                    <div className="px-3.5 pb-3.5">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleDeleteStory(s._id)}
                        className="w-full rounded-xl text-rose-600 border-rose-200 dark:border-rose-900/50 hover:bg-rose-50 dark:hover:bg-rose-950/40 cursor-pointer gap-1.5"
                      >
                        <Trash2 size={14} /> Remove Story
                      </Button>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default AdminPanel;
