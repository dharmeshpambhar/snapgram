import React, { useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { toast } from "sonner";
import {
  Camera,
  Globe,
  Loader2,
  Lock,
  MapPin,
  Moon,
  Palette,
  Settings,
  Shield,
  Sun,
  User,
  X,
} from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Textarea } from "./ui/textarea";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./ui/select";
import { setAuthUser } from "@/redux/authSlice";
import { useTheme } from "@/context/ThemeContext";

const SettingsPage = () => {
  const imageRef = useRef(null);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user } = useSelector((store) => store.auth);
  const { darkMode, toggleTheme } = useTheme();

  const [activeSection, setActiveSection] = useState("profile"); // "profile" | "security" | "appearance"
  const [loading, setLoading] = useState(false);

  const [imagePreview, setImagePreview] = useState(user?.profilePicture || "");
  const [removePhoto, setRemovePhoto] = useState(false);

  const [profileInput, setProfileInput] = useState({
    username: user?.username || "",
    email: user?.email || "",
    bio: user?.bio || "",
    website: user?.website || "",
    location: user?.location || "",
    gender: user?.gender || "",
    profilePhoto: null,
  });

  const [passwordInput, setPasswordInput] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast.error("Only image files are allowed!");
      return;
    }
    setProfileInput((prev) => ({ ...prev, profilePhoto: file }));
    setImagePreview(URL.createObjectURL(file));
    setRemovePhoto(false);
  };

  const handleRemoveImage = () => {
    setProfileInput((prev) => ({ ...prev, profilePhoto: null }));
    setImagePreview("");
    setRemovePhoto(true);
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    if (!profileInput.username.trim()) {
      toast.error("Username cannot be empty!");
      return;
    }
    if (!profileInput.email.trim()) {
      toast.error("Email cannot be empty!");
      return;
    }

    const formData = new FormData();
    formData.append("username", profileInput.username.trim());
    formData.append("email", profileInput.email.trim());
    formData.append("bio", profileInput.bio);
    formData.append("website", profileInput.website.trim());
    formData.append("location", profileInput.location.trim());
    if (profileInput.gender) formData.append("gender", profileInput.gender);
    if (removePhoto) formData.append("removePhoto", "true");
    if (profileInput.profilePhoto instanceof File) {
      formData.append("profilePhoto", profileInput.profilePhoto);
    }

    try {
      setLoading(true);
      const res = await axios.post(
        "http://localhost:8000/api/v1/user/profile/edit",
        formData,
        {
          headers: { "Content-Type": "multipart/form-data" },
          withCredentials: true,
        }
      );

      if (res.data.success) {
        dispatch(setAuthUser(res.data.user));
        toast.success(res.data.message || "Profile updated!");
        navigate(`/profile/${res.data.user?._id}`);
      }
    } catch (error) {
      toast.error(error?.response?.data?.message || "Failed to update profile");
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    if (!passwordInput.currentPassword || !passwordInput.newPassword) {
      toast.error("Please fill in both current and new password.");
      return;
    }
    if (passwordInput.newPassword.length < 6) {
      toast.error("New password must be at least 6 characters.");
      return;
    }
    if (passwordInput.newPassword !== passwordInput.confirmPassword) {
      toast.error("New passwords do not match!");
      return;
    }

    const formData = new FormData();
    formData.append("currentPassword", passwordInput.currentPassword);
    formData.append("newPassword", passwordInput.newPassword);

    try {
      setLoading(true);
      const res = await axios.post(
        "http://localhost:8000/api/v1/user/profile/edit",
        formData,
        {
          headers: { "Content-Type": "multipart/form-data" },
          withCredentials: true,
        }
      );

      if (res.data.success) {
        toast.success("Password updated successfully!");
        setPasswordInput({ currentPassword: "", newPassword: "", confirmPassword: "" });
      }
    } catch (error) {
      toast.error(error?.response?.data?.message || "Failed to change password");
    } finally {
      setLoading(false);
    }
  };

  const navTabs = [
    { id: "profile", label: "Edit Full Profile", icon: User },
    { id: "security", label: "Password & Security", icon: Shield },
    { id: "appearance", label: "Appearance", icon: Palette },
  ];

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8">
      <div className="mb-6 flex items-center gap-3">
        <div className="w-10 h-10 rounded-2xl snap-gradient text-white flex items-center justify-center shadow-md shadow-emerald-500/20">
          <Settings size={20} />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Settings</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Manage your full profile, security, and Snapgram preferences
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
        {/* Settings Sidebar */}
        <aside className="md:col-span-4 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/80 dark:border-slate-800 p-3 h-fit space-y-1">
          {navTabs.map((tab) => {
            const Icon = tab.icon;
            const active = activeSection === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveSection(tab.id)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-sm font-semibold transition-all cursor-pointer ${
                  active
                    ? "snap-gradient-btn text-white shadow-sm"
                    : "text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                }`}
              >
                <Icon size={18} />
                {tab.label}
              </button>
            );
          })}
        </aside>

        {/* Settings Content */}
        <div className="md:col-span-8 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/80 dark:border-slate-800 p-6 sm:p-8">
          {activeSection === "profile" && (
            <form onSubmit={handleSaveProfile} className="space-y-6">
              <div>
                <h2 className="text-lg font-bold text-slate-900 dark:text-white">Edit Full Profile</h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Update your public profile details, avatar, and contact info.
                </p>
              </div>

              {/* Avatar Card */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-50 dark:bg-slate-800/60 border border-slate-200/70 dark:border-slate-700 rounded-2xl p-4">
                <div className="flex items-center gap-4">
                  <div className="relative">
                    <Avatar className="w-16 h-16 ring-2 ring-white dark:ring-slate-900 shadow-sm">
                      <AvatarImage src={imagePreview} alt="Profile" />
                      <AvatarFallback className="snap-gradient text-white font-bold text-lg">
                        {profileInput.username?.[0]?.toUpperCase() || "U"}
                      </AvatarFallback>
                    </Avatar>
                    {imagePreview && (
                      <button
                        type="button"
                        onClick={handleRemoveImage}
                        title="Remove photo"
                        className="absolute -top-1 -right-1 bg-slate-900/85 hover:bg-slate-900 p-1 rounded-full text-white cursor-pointer"
                      >
                        <X size={12} />
                      </button>
                    )}
                  </div>
                  <div>
                    <p className="font-bold text-sm text-slate-900 dark:text-white">
                      @{profileInput.username || user?.username}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      JPG, PNG or WEBP
                    </p>
                  </div>
                </div>
                <input
                  ref={imageRef}
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="hidden"
                />
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => imageRef.current.click()}
                  className="rounded-xl border-slate-200 dark:border-slate-700 font-semibold gap-2 cursor-pointer"
                >
                  <Camera size={15} />
                  Change Photo
                </Button>
              </div>

              {/* Username & Email */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Username
                  </label>
                  <Input
                    value={profileInput.username}
                    onChange={(e) =>
                      setProfileInput({ ...profileInput, username: e.target.value })
                    }
                    placeholder="username"
                    className="h-10 rounded-xl border-slate-200 dark:border-slate-700 dark:bg-slate-800/70"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Email
                  </label>
                  <Input
                    type="email"
                    value={profileInput.email}
                    onChange={(e) =>
                      setProfileInput({ ...profileInput, email: e.target.value })
                    }
                    placeholder="you@example.com"
                    className="h-10 rounded-xl border-slate-200 dark:border-slate-700 dark:bg-slate-800/70"
                  />
                </div>
              </div>

              {/* Bio */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Bio
                </label>
                <Textarea
                  value={profileInput.bio}
                  onChange={(e) =>
                    setProfileInput({ ...profileInput, bio: e.target.value })
                  }
                  rows={3}
                  placeholder="Tell people about yourself..."
                  className="rounded-xl border-slate-200 dark:border-slate-700 dark:bg-slate-800/70 resize-none"
                />
              </div>

              {/* Location & Website */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold uppercase tracking-wider text-slate-500 flex items-center gap-1">
                    <MapPin size={12} /> Location
                  </label>
                  <Input
                    value={profileInput.location}
                    onChange={(e) =>
                      setProfileInput({ ...profileInput, location: e.target.value })
                    }
                    placeholder="City, Country"
                    className="h-10 rounded-xl border-slate-200 dark:border-slate-700 dark:bg-slate-800/70"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold uppercase tracking-wider text-slate-500 flex items-center gap-1">
                    <Globe size={12} /> Website / Portfolio
                  </label>
                  <Input
                    value={profileInput.website}
                    onChange={(e) =>
                      setProfileInput({ ...profileInput, website: e.target.value })
                    }
                    placeholder="https://yoursite.com"
                    className="h-10 rounded-xl border-slate-200 dark:border-slate-700 dark:bg-slate-800/70"
                  />
                </div>
              </div>

              {/* Gender */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Gender
                </label>
                <Select
                  value={profileInput.gender}
                  onValueChange={(value) =>
                    setProfileInput({ ...profileInput, gender: value })
                  }
                >
                  <SelectTrigger className="w-full sm:w-56 h-10 rounded-xl border-slate-200 dark:border-slate-700 dark:bg-slate-800/70">
                    <SelectValue placeholder="Select gender" />
                  </SelectTrigger>
                  <SelectContent className="rounded-xl">
                    <SelectGroup>
                      <SelectItem value="male">Male</SelectItem>
                      <SelectItem value="female">Female</SelectItem>
                      <SelectItem value="other">Other</SelectItem>
                    </SelectGroup>
                  </SelectContent>
                </Select>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => navigate(`/profile/${user?._id}`)}
                  className="rounded-xl cursor-pointer"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={loading}
                  className="rounded-xl snap-gradient-btn text-white font-semibold px-6 cursor-pointer"
                >
                  {loading ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Saving...
                    </>
                  ) : (
                    "Save Full Profile"
                  )}
                </Button>
              </div>
            </form>
          )}

          {activeSection === "security" && (
            <form onSubmit={handlePasswordChange} className="space-y-5">
              <div>
                <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <Lock size={18} className="text-emerald-500" />
                  Change Password
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Keep your account secure with a strong password.
                </p>
              </div>

              <div className="space-y-3">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Current Password
                  </label>
                  <Input
                    type="password"
                    value={passwordInput.currentPassword}
                    onChange={(e) =>
                      setPasswordInput({ ...passwordInput, currentPassword: e.target.value })
                    }
                    className="h-10 rounded-xl border-slate-200 dark:border-slate-700 dark:bg-slate-800/70"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    New Password
                  </label>
                  <Input
                    type="password"
                    value={passwordInput.newPassword}
                    onChange={(e) =>
                      setPasswordInput({ ...passwordInput, newPassword: e.target.value })
                    }
                    className="h-10 rounded-xl border-slate-200 dark:border-slate-700 dark:bg-slate-800/70"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Confirm New Password
                  </label>
                  <Input
                    type="password"
                    value={passwordInput.confirmPassword}
                    onChange={(e) =>
                      setPasswordInput({ ...passwordInput, confirmPassword: e.target.value })
                    }
                    className="h-10 rounded-xl border-slate-200 dark:border-slate-700 dark:bg-slate-800/70"
                  />
                </div>
              </div>

              <div className="flex justify-end pt-3 border-t border-slate-100 dark:border-slate-800">
                <Button
                  type="submit"
                  disabled={loading}
                  className="rounded-xl snap-gradient-btn text-white font-semibold px-6 cursor-pointer"
                >
                  {loading ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Updating...
                    </>
                  ) : (
                    "Update Password"
                  )}
                </Button>
              </div>
            </form>
          )}

          {activeSection === "appearance" && (
            <div className="space-y-6">
              <div>
                <h2 className="text-lg font-bold text-slate-900 dark:text-white">Appearance</h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Personalize how Snapgram looks on your device.
                </p>
              </div>

              <div className="flex items-center justify-between p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl snap-gradient text-white flex items-center justify-center">
                    {darkMode ? <Moon size={18} /> : <Sun size={18} />}
                  </div>
                  <div>
                    <p className="font-bold text-sm text-slate-900 dark:text-white">
                      {darkMode ? "Midnight Mode" : "Studio Light Mode"}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Toggle between crisp light and midnight dark theme
                    </p>
                  </div>
                </div>
                <Button
                  type="button"
                  onClick={toggleTheme}
                  variant="outline"
                  className="rounded-xl font-semibold cursor-pointer"
                >
                  Switch to {darkMode ? "Light" : "Dark"}
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default SettingsPage;
