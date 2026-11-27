import React, { useState, useMemo, useCallback, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useLocation, useNavigate } from "react-router-dom";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import {
  Camera,
  Compass,
  Heart,
  Home,
  LogOut,
  MessageCircle,
  Moon,
  PlusSquare,
  Search,
  Settings,
  Shield,
  Sparkles,
  Sun,
  Wand2,
} from "lucide-react";
import { toast } from "sonner";
import axios from "axios";
import { setAuthUser } from "@/redux/authSlice";
import { setPosts, setselectedPost } from "@/redux/postSlice";
import { clearNotifications } from "@/redux/rtnSlice";
import CreatePost from "./CreatePost";
import { Popover, PopoverContent, PopoverTrigger } from "./ui/popover";
import { useTheme } from "@/context/ThemeContext";

const LeftSidebar = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const { darkMode, toggleTheme } = useTheme();
  const { user } = useSelector((store) => store.auth);
  const { likeNotification } = useSelector((store) => store.realTimeNotification);

  const [open, setOpen] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);

  useEffect(() => {
    if (showNotifications) {
      const timer = setTimeout(() => {
        dispatch(clearNotifications());
      }, 4000);
      return () => clearTimeout(timer);
    }
  }, [showNotifications, dispatch]);

  const logoutHandler = useCallback(async () => {
    try {
      const res = await axios.get(`http://localhost:8000/api/v1/user/logout`, {
        withCredentials: true,
      });
      if (res.data.success) {
        dispatch(setAuthUser(null));
        dispatch(setselectedPost(null));
        dispatch(setPosts([]));
        navigate("/login");
        toast.success(res.data.message);
      }
    } catch (error) {
      toast.error(error?.response?.data?.message || "Logout failed");
    }
  }, [dispatch, navigate]);

  const sidebarHandler = useCallback(
    (action) => {
      const actions = {
        Logout: logoutHandler,
        Create: () => setOpen(true),
        Profile: () => navigate(`/profile/${user?._id}`),
        Home: () => navigate("/"),
        Explore: () => navigate("/explore"),
        Studio: () => navigate("/studio"),
        Messages: () => navigate("/chat"),
        Search: () => navigate("/search"),
        Settings: () => navigate("/settings"),
        Admin: () => navigate("/admin"),
        Notifications: () => setShowNotifications((prev) => !prev),
      };
      actions[action]?.();
    },
    [navigate, user?._id, logoutHandler]
  );

  const isActive = (text) => {
    if (text === "Home") return location.pathname === "/";
    if (text === "Explore") return location.pathname === "/explore";
    if (text === "Studio") return location.pathname === "/studio";
    if (text === "Search") return location.pathname === "/search";
    if (text === "Messages") return location.pathname.startsWith("/chat");
    if (text === "Settings") return location.pathname === "/settings" || location.pathname === "/account/edit";
    if (text === "Admin") return location.pathname === "/admin";
    if (text === "Profile") return location.pathname.startsWith("/profile");
    return false;
  };

  const sidebarItems = useMemo(
    () => [
      { icon: Home, text: "Home" },
      { icon: Compass, text: "Explore" },
      { icon: Wand2, text: "Studio" },
      { icon: Search, text: "Search" },
      { icon: MessageCircle, text: "Messages" },
      { icon: Heart, text: "Notifications", badge: likeNotification.length },
      { icon: PlusSquare, text: "Create" },
      { icon: Settings, text: "Settings" },
      ...(user?.role === "admin" ? [{ icon: Shield, text: "Admin" }] : []),
      { isAvatar: true, text: "Profile" },
    ],
    [likeNotification.length, user?.role]
  );

  return (
    <>
      {/* Desktop / Tablet Sidebar */}
      <aside className="hidden md:flex fixed top-0 left-0 z-40 h-screen w-[80px] xl:w-[250px] flex-col justify-between border-r border-slate-200/80 dark:border-slate-800/90 bg-white/90 dark:bg-slate-950/90 backdrop-blur-xl px-3 xl:px-5 py-6 transition-all duration-200">
        <div>
          {/* Brand */}
          <div
            onClick={() => navigate("/")}
            className="flex items-center justify-center xl:justify-start gap-3 px-2 mb-7 cursor-pointer group"
          >
            <div className="w-10 h-10 rounded-2xl snap-gradient flex items-center justify-center text-white shadow-md shadow-emerald-500/20 group-hover:scale-105 transition-transform">
              <Camera size={20} strokeWidth={2.2} />
            </div>
            <span className="hidden xl:block font-brand text-3xl tracking-wide snap-gradient-text">
              Snapgram
            </span>
          </div>

          {/* Nav Items */}
          <nav className="space-y-1">
            {sidebarItems.map((item) => {
              const active = isActive(item.text);
              const Icon = item.icon;

              if (item.text === "Notifications") {
                return (
                  <Popover
                    key={item.text}
                    open={showNotifications}
                    onOpenChange={setShowNotifications}
                  >
                    <PopoverTrigger asChild>
                      <button
                        type="button"
                        onClick={() => sidebarHandler(item.text)}
                        className={`w-full flex items-center justify-center xl:justify-start gap-4 px-3.5 py-2.5 rounded-2xl transition-all duration-200 relative group cursor-pointer ${
                          showNotifications
                            ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 font-semibold"
                            : "text-slate-600 dark:text-slate-400 hover:bg-slate-100/80 dark:hover:bg-slate-900 hover:text-slate-900 dark:hover:text-white"
                        }`}
                      >
                        <div className="relative">
                          <Icon
                            size={21}
                            strokeWidth={showNotifications ? 2.4 : 1.9}
                            className="group-hover:scale-105 transition-transform"
                          />
                          {likeNotification.length > 0 && (
                            <span className="absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] px-1 rounded-full snap-gradient-btn text-white text-[10px] font-bold flex items-center justify-center shadow-sm">
                              {likeNotification.length}
                            </span>
                          )}
                        </div>
                        <span className="hidden xl:block text-[15px]">Notifications</span>
                      </button>
                    </PopoverTrigger>
                    <PopoverContent
                      side="right"
                      align="start"
                      className="w-80 bg-white/95 dark:bg-slate-900/95 backdrop-blur-xl border border-slate-200/80 dark:border-slate-800 shadow-xl p-4 rounded-2xl"
                    >
                      <div className="flex items-center justify-between mb-3">
                        <h3 className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-1.5">
                          <Sparkles size={15} className="text-emerald-500" />
                          Notifications
                        </h3>
                        {likeNotification.length > 0 && (
                          <span className="text-xs font-medium text-emerald-600 bg-emerald-50 dark:bg-emerald-500/10 px-2 py-0.5 rounded-full">
                            {likeNotification.length} new
                          </span>
                        )}
                      </div>
                      <div className="max-h-64 overflow-y-auto space-y-2">
                        {likeNotification.length === 0 ? (
                          <p className="text-slate-400 text-sm text-center py-6">
                            You&apos;re all caught up!
                          </p>
                        ) : (
                          likeNotification.map((notification, idx) => (
                            <div
                              key={notification.userId || idx}
                              className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800 transition"
                            >
                              <Avatar className="w-9 h-9 ring-2 ring-emerald-100 dark:ring-emerald-900">
                                <AvatarImage src={notification.userDetails?.profilePicture} />
                                <AvatarFallback className="bg-emerald-100 text-emerald-700 text-xs font-bold">
                                  {notification.userDetails?.username?.slice(0, 2).toUpperCase() || "U"}
                                </AvatarFallback>
                              </Avatar>
                              <p className="text-sm text-slate-700 dark:text-slate-300 leading-snug">
                                <span className="font-semibold text-slate-900 dark:text-white">
                                  {notification.userDetails?.username}
                                </span>{" "}
                                liked your post
                              </p>
                            </div>
                          ))
                        )}
                      </div>
                    </PopoverContent>
                  </Popover>
                );
              }

              return (
                <button
                  key={item.text}
                  type="button"
                  onClick={() => sidebarHandler(item.text)}
                  className={`w-full flex items-center justify-center xl:justify-start gap-4 px-3.5 py-2.5 rounded-2xl transition-all duration-200 group cursor-pointer ${
                    active
                      ? "bg-gradient-to-r from-emerald-500/15 to-cyan-500/10 text-slate-900 dark:text-white font-semibold"
                      : "text-slate-600 dark:text-slate-400 hover:bg-slate-100/80 dark:hover:bg-slate-900 hover:text-slate-900 dark:hover:text-white"
                  }`}
                >
                  {item.isAvatar ? (
                    <div className={`rounded-full ${active ? "story-ring" : ""}`}>
                      <Avatar className="w-7 h-7 border border-white dark:border-slate-900">
                        <AvatarImage src={user?.profilePicture} alt="Profile" />
                        <AvatarFallback className="snap-gradient text-white text-xs font-bold">
                          {user?.username?.slice(0, 2).toUpperCase() || "U"}
                        </AvatarFallback>
                      </Avatar>
                    </div>
                  ) : (
                    <Icon
                      size={21}
                      strokeWidth={active ? 2.4 : 1.9}
                      className={`group-hover:scale-105 transition-transform ${
                        active ? "text-emerald-600 dark:text-emerald-400" : ""
                      }`}
                    />
                  )}
                  <span className="hidden xl:block text-[15px]">{item.text}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Bottom Logout */}
        <div className="space-y-1.5 pt-4 border-t border-slate-100 dark:border-slate-800/80">
          <button
            type="button"
            onClick={() => sidebarHandler("Logout")}
            className="w-full flex items-center justify-center xl:justify-start gap-4 px-3.5 py-2.5 rounded-2xl text-slate-500 dark:text-slate-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 hover:text-rose-600 transition-all duration-200 cursor-pointer group"
          >
            <LogOut size={20} className="group-hover:scale-105 transition-transform" />
            <span className="hidden xl:block text-[14px] font-medium">Logout</span>
          </button>
        </div>
      </aside>

      {/* Mobile Top Bar */}
      <header className="md:hidden sticky top-0 z-40 flex items-center justify-between px-4 py-3 bg-white/90 dark:bg-slate-950/90 backdrop-blur-xl border-b border-slate-200/80 dark:border-slate-800">
        <div onClick={() => navigate("/")} className="flex items-center gap-2.5 cursor-pointer">
          <div className="w-8 h-8 rounded-xl snap-gradient flex items-center justify-center text-white shadow-sm">
            <Camera size={16} />
          </div>
          <span className="font-brand text-2xl snap-gradient-text">Snapgram</span>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={toggleTheme}
            className="p-2 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-900 transition"
            title="Toggle theme"
          >
            {darkMode ? <Sun size={19} className="text-amber-400" /> : <Moon size={19} className="text-indigo-500" />}
          </button>
          <button
            type="button"
            onClick={() => sidebarHandler("Logout")}
            className="p-2 rounded-xl text-slate-500 hover:bg-rose-50 hover:text-rose-600 transition"
            title="Logout"
          >
            <LogOut size={19} />
          </button>
        </div>
      </header>

      {/* Mobile Bottom Nav */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 flex items-center justify-around bg-white/95 dark:bg-slate-950/95 backdrop-blur-xl border-t border-slate-200/80 dark:border-slate-800 px-2 py-2.5 shadow-lg">
        {[
          { icon: Home, text: "Home" },
          { icon: Compass, text: "Explore" },
          { icon: Wand2, text: "Studio" },
          { icon: MessageCircle, text: "Messages" },
          { isAvatar: true, text: "Profile" },
        ].map((item) => {
          const active = isActive(item.text);
          const Icon = item.icon;
          return (
            <button
              key={item.text}
              type="button"
              onClick={() => sidebarHandler(item.text)}
              className={`p-2 rounded-xl transition ${
                active ? "text-emerald-600 dark:text-emerald-400 bg-emerald-500/10" : "text-slate-600 dark:text-slate-400"
              }`}
            >
              {item.isAvatar ? (
                <Avatar className="w-6 h-6">
                  <AvatarImage src={user?.profilePicture} alt="Profile" />
                  <AvatarFallback className="text-[10px] bg-emerald-500 text-white">
                    {user?.username?.slice(0, 2).toUpperCase() || "U"}
                  </AvatarFallback>
                </Avatar>
              ) : (
                <Icon size={21} strokeWidth={active ? 2.4 : 1.9} />
              )}
            </button>
          );
        })}
      </nav>

      <CreatePost open={open} setOpen={setOpen} />
    </>
  );
};

export default LeftSidebar;
