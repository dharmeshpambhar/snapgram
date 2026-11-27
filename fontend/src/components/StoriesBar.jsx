import React, { useEffect, useMemo, useRef, useState } from "react";
import { useSelector } from "react-redux";
import axios from "axios";
import { toast } from "sonner";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "./ui/dialog";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { ChevronLeft, ChevronRight, ImagePlus, Loader2, Plus, X } from "lucide-react";

const StoriesBar = () => {
  const { user } = useSelector((store) => store.auth);
  const [stories, setStories] = useState([]);
  const [addOpen, setAddOpen] = useState(false);
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState("");
  const [caption, setCaption] = useState("");
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef(null);

  // Story viewer state
  const [viewerOpen, setViewerOpen] = useState(false);
  const [activeGroupIdx, setActiveGroupIdx] = useState(0);
  const [activeItemIdx, setActiveItemIdx] = useState(0);

  useEffect(() => {
    const fetchStories = async () => {
      try {
        const res = await axios.get("http://localhost:8000/api/v1/story/all", {
          withCredentials: true,
        });
        if (res.data.success) {
          setStories(res.data.stories || []);
        }
      } catch (err) {
        console.error("Failed to fetch stories:", err);
      }
    };
    fetchStories();
  }, []);

  // Group stories by author
  const storyGroups = useMemo(() => {
    const map = new Map();
    stories.forEach((s) => {
      const authorId = s?.author?._id;
      if (!authorId) return;
      if (!map.has(authorId)) {
        map.set(authorId, { author: s.author, items: [] });
      }
      map.get(authorId).items.push(s);
    });
    return Array.from(map.values());
  }, [stories]);

  const myStoryGroupIdx = storyGroups.findIndex((g) => g.author?._id === user?._id);

  // Auto-advance story viewer every 5 seconds
  useEffect(() => {
    if (!viewerOpen || storyGroups.length === 0) return;
    const timer = setTimeout(() => {
      handleNextStory();
    }, 5000);
    return () => clearTimeout(timer);
  });

  const handleNextStory = () => {
    const currentGroup = storyGroups[activeGroupIdx];
    if (!currentGroup) {
      setViewerOpen(false);
      return;
    }
    if (activeItemIdx < currentGroup.items.length - 1) {
      setActiveItemIdx((i) => i + 1);
    } else if (activeGroupIdx < storyGroups.length - 1) {
      setActiveGroupIdx((g) => g + 1);
      setActiveItemIdx(0);
    } else {
      setViewerOpen(false);
    }
  };

  const handlePrevStory = () => {
    if (activeItemIdx > 0) {
      setActiveItemIdx((i) => i - 1);
    } else if (activeGroupIdx > 0) {
      const prevGroup = storyGroups[activeGroupIdx - 1];
      setActiveGroupIdx((g) => g - 1);
      setActiveItemIdx(Math.max(0, prevGroup.items.length - 1));
    }
  };

  const handleFileChange = (e) => {
    const selected = e.target.files?.[0];
    if (!selected) return;
    if (!selected.type.startsWith("image/")) {
      toast.error("Only images are allowed for stories!");
      return;
    }
    setFile(selected);
    setPreview(URL.createObjectURL(selected));
  };

  const handleUploadStory = async () => {
    if (!file) {
      toast.error("Please select an image for your story.");
      return;
    }
    try {
      setUploading(true);
      const formData = new FormData();
      formData.append("image", file);
      formData.append("caption", caption.trim());

      const res = await axios.post("http://localhost:8000/api/v1/story/add", formData, {
        headers: { "Content-Type": "multipart/form-data" },
        withCredentials: true,
      });

      if (res.data.success) {
        setStories((prev) => [res.data.story, ...prev]);
        toast.success("Story shared for 24 hours!");
        setFile(null);
        setPreview("");
        setCaption("");
        setAddOpen(false);
      }
    } catch (error) {
      toast.error(error?.response?.data?.message || "Failed to upload story");
    } finally {
      setUploading(false);
    }
  };

  const activeGroup = storyGroups[activeGroupIdx];
  const activeStory = activeGroup?.items[activeItemIdx];

  return (
    <>
      <div className="bg-white dark:bg-slate-900/90 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs px-4 py-3.5 overflow-x-auto">
        <div className="flex items-center gap-4 min-w-max">
          {/* Add Story Button */}
          <button
            type="button"
            onClick={() => setAddOpen(true)}
            className="flex flex-col items-center gap-1.5 group w-16 cursor-pointer"
          >
            <div className="relative">
              <div
                className={`rounded-full p-[2.5px] ${
                  myStoryGroupIdx !== -1 ? "story-ring" : "bg-slate-200 dark:bg-slate-700"
                }`}
              >
                <div className="bg-white dark:bg-slate-900 p-[2px] rounded-full">
                  <Avatar className="w-12 h-12">
                    <AvatarImage src={user?.profilePicture} alt="Your story" />
                    <AvatarFallback className="snap-gradient text-white font-bold text-xs">
                      {user?.username?.slice(0, 2).toUpperCase() || "U"}
                    </AvatarFallback>
                  </Avatar>
                </div>
              </div>
              <span className="absolute bottom-0 right-0 w-5 h-5 rounded-full snap-gradient-btn text-white border-2 border-white dark:border-slate-900 flex items-center justify-center shadow-sm group-hover:scale-110 transition-transform">
                <Plus size={12} strokeWidth={3} />
              </span>
            </div>
            <span className="text-[11px] font-semibold text-slate-700 dark:text-slate-300 truncate w-full text-center">
              Add Story
            </span>
          </button>

          {/* Active Story Circles */}
          {storyGroups.map((group, idx) => (
            <button
              key={group.author._id}
              type="button"
              onClick={() => {
                setActiveGroupIdx(idx);
                setActiveItemIdx(0);
                setViewerOpen(true);
              }}
              className="flex flex-col items-center gap-1.5 group w-16 cursor-pointer"
            >
              <div className="story-ring rounded-full p-[2.5px] group-hover:scale-105 transition-transform">
                <div className="bg-white dark:bg-slate-900 p-[2px] rounded-full">
                  <Avatar className="w-12 h-12">
                    <AvatarImage src={group.author.profilePicture} alt={group.author.username} />
                    <AvatarFallback className="bg-emerald-100 text-emerald-700 font-bold text-xs">
                      {group.author.username?.slice(0, 2).toUpperCase() || "U"}
                    </AvatarFallback>
                  </Avatar>
                </div>
              </div>
              <span className="text-[11px] font-medium text-slate-600 dark:text-slate-300 truncate w-full text-center group-hover:text-emerald-600 dark:group-hover:text-emerald-400">
                {group.author._id === user?._id ? "Your Story" : group.author.username}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Add Story Modal */}
      <Dialog open={addOpen} onOpenChange={setAddOpen}>
        <DialogContent className="sm:max-w-md rounded-3xl p-6 bg-white dark:bg-slate-900 dark:border-slate-800">
          <DialogHeader>
            <DialogTitle className="text-center font-bold text-lg text-slate-900 dark:text-white">
              Add a 24h Story
            </DialogTitle>
          </DialogHeader>

          {preview ? (
            <div className="relative h-72 rounded-2xl overflow-hidden bg-black">
              <img src={preview} alt="Story preview" className="w-full h-full object-contain" />
              <button
                type="button"
                onClick={() => {
                  setFile(null);
                  setPreview("");
                }}
                className="absolute top-2.5 right-2.5 p-1.5 rounded-full bg-black/70 text-white cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>
          ) : (
            <div
              onClick={() => fileRef.current.click()}
              className="h-52 rounded-2xl border-2 border-dashed border-slate-200 dark:border-slate-700 hover:border-emerald-500 bg-slate-50/70 dark:bg-slate-950/50 flex flex-col items-center justify-center gap-2 cursor-pointer transition"
            >
              <div className="w-12 h-12 rounded-2xl snap-gradient text-white flex items-center justify-center">
                <ImagePlus size={22} />
              </div>
              <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                Click to choose a story photo
              </p>
              <p className="text-xs text-slate-400">Disappears automatically after 24 hours</p>
            </div>
          )}

          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            className="hidden"
          />

          <Input
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
            placeholder="Add a short story caption (optional)..."
            className="rounded-xl border-slate-200 dark:border-slate-700 dark:bg-slate-800"
          />

          <Button
            type="button"
            disabled={!file || uploading}
            onClick={handleUploadStory}
            className="w-full h-11 rounded-xl snap-gradient-btn text-white font-semibold cursor-pointer"
          >
            {uploading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Sharing Story...
              </>
            ) : (
              "Share Story"
            )}
          </Button>
        </DialogContent>
      </Dialog>

      {/* Full-Screen Story Viewer */}
      {viewerOpen && activeStory && (
        <div
          onClick={() => setViewerOpen(false)}
          className="fixed inset-0 z-50 bg-black/95 backdrop-blur-md flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-md h-[82vh] rounded-3xl overflow-hidden bg-slate-950 shadow-2xl border border-white/10 flex flex-col justify-between"
          >
            {/* Progress Bars */}
            <div className="relative z-20 p-4 bg-gradient-to-b from-black/70 to-transparent space-y-3">
              <div className="flex gap-1.5">
                {activeGroup.items.map((item, idx) => (
                  <div key={item._id} className="h-1 flex-1 rounded-full bg-white/30 overflow-hidden">
                    <div
                      className={`h-full bg-white transition-all duration-300 ${
                        idx <= activeItemIdx ? "w-full" : "w-0"
                      }`}
                    />
                  </div>
                ))}
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <Avatar className="w-8 h-8 ring-2 ring-white/40">
                    <AvatarImage src={activeGroup.author.profilePicture} />
                    <AvatarFallback className="bg-emerald-600 text-white text-xs font-bold">
                      {activeGroup.author.username?.slice(0, 2).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  <span className="text-white font-semibold text-sm">
                    @{activeGroup.author.username}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setViewerOpen(false)}
                  className="p-1.5 rounded-full bg-white/10 hover:bg-white/20 text-white cursor-pointer"
                >
                  <X size={18} />
                </button>
              </div>
            </div>

            {/* Story Image */}
            <img
              src={activeStory.image}
              alt="Story"
              className="absolute inset-0 w-full h-full object-cover"
            />

            {/* Left/Right Navigation */}
            <button
              type="button"
              onClick={handlePrevStory}
              className="absolute left-2 top-1/2 -translate-y-1/2 z-20 p-2 rounded-full bg-black/40 hover:bg-black/60 text-white cursor-pointer"
            >
              <ChevronLeft size={20} />
            </button>
            <button
              type="button"
              onClick={handleNextStory}
              className="absolute right-2 top-1/2 -translate-y-1/2 z-20 p-2 rounded-full bg-black/40 hover:bg-black/60 text-white cursor-pointer"
            >
              <ChevronRight size={20} />
            </button>

            {/* Caption Footer */}
            {activeStory.caption && (
              <div className="relative z-20 p-5 bg-gradient-to-t from-black/80 via-black/40 to-transparent">
                <p className="text-white text-sm text-center font-medium">
                  {activeStory.caption}
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
};

export default StoriesBar;
