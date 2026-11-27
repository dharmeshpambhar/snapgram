import React, { useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { toast } from "sonner";
import {
  Download,
  ImagePlus,
  Loader2,
  RotateCcw,
  Sliders,
  Sparkles,
  Upload,
  Wand2,
} from "lucide-react";
import { Button } from "./ui/button";
import { Textarea } from "./ui/textarea";
import { setPosts } from "@/redux/postSlice";

const FILTER_PRESETS = [
  { name: "Original", filter: "none" },
  { name: "Aurora Pop", filter: "saturate(1.35) contrast(1.08) hue-rotate(-8deg)" },
  { name: "Golden Hour", filter: "sepia(0.28) saturate(1.4) brightness(1.06)" },
  { name: "Cyber Noir", filter: "contrast(1.25) saturate(1.2) hue-rotate(15deg) brightness(0.95)" },
  { name: "Film Vintage", filter: "sepia(0.35) contrast(0.95) brightness(1.04)" },
  { name: "B&W Editorial", filter: "grayscale(1) contrast(1.2)" },
];

const CAPTION_IDEAS = {
  Photography: "Chasing light and framing quiet stories. ✨ #Photography #Minimal #Snapgram",
  Travel: "New horizons, fresh air, and unforgettable views. 🌍 #Travel #Nature #Wanderlust",
  Design: "Crafted with intention—clean lines and calm energy. 🎨 #Design #Creative #Studio",
  Tech: "Building the future one line at a time. ⚡ #Tech #Developer #Innovation",
  Food: "Good mood, great flavors, and cozy corners. ☕ #Food #Lifestyle #Moments",
};

const CreatorStudio = () => {
  const fileRef = useRef(null);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { posts } = useSelector((store) => store.post);

  const [imageSrc, setImageSrc] = useState("");
  const [selectedPreset, setSelectedPreset] = useState(FILTER_PRESETS[0]);
  const [brightness, setBrightness] = useState(100);
  const [contrast, setContrast] = useState(100);
  const [saturate, setSaturate] = useState(100);
  const [caption, setCaption] = useState("");
  const [loading, setLoading] = useState(false);

  const computedFilter = `${
    selectedPreset.filter === "none" ? "" : selectedPreset.filter + " "
  }brightness(${brightness}%) contrast(${contrast}%) saturate(${saturate}%)`.trim();

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast.error("Please select an image file.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => setImageSrc(reader.result);
    reader.readAsDataURL(file);
  };

  const resetEdits = () => {
    setSelectedPreset(FILTER_PRESETS[0]);
    setBrightness(100);
    setContrast(100);
    setSaturate(100);
  };

  const renderFilteredBlob = () =>
    new Promise((resolve, reject) => {
      const img = new Image();
      img.crossOrigin = "anonymous";
      img.onload = () => {
        const canvas = document.createElement("canvas");
        canvas.width = img.width;
        canvas.height = img.height;
        const ctx = canvas.getContext("2d");
        ctx.filter = computedFilter || "none";
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        canvas.toBlob(
          (blob) => {
            if (blob) resolve(blob);
            else reject(new Error("Canvas export failed"));
          },
          "image/jpeg",
          0.92
        );
      };
      img.onerror = reject;
      img.src = imageSrc;
    });

  const handleDownload = async () => {
    if (!imageSrc) return;
    try {
      const blob = await renderFilteredBlob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `snapgram-studio-${Date.now()}.jpg`;
      a.click();
      URL.revokeObjectURL(url);
      toast.success("Edited photo downloaded!");
    } catch {
      toast.error("Could not export image.");
    }
  };

  const handlePublish = async () => {
    if (!imageSrc) {
      toast.error("Upload a photo first!");
      return;
    }
    try {
      setLoading(true);
      const blob = await renderFilteredBlob();
      const file = new File([blob], `studio-${Date.now()}.jpg`, { type: "image/jpeg" });
      const formData = new FormData();
      formData.append("image", file);
      formData.append("caption", caption.trim());

      const res = await axios.post("http://localhost:8000/api/v1/post/addpost", formData, {
        headers: { "Content-Type": "multipart/form-data" },
        withCredentials: true,
      });

      if (res.data.success) {
        dispatch(setPosts([res.data.post, ...posts]));
        toast.success("Published from Creator Studio!");
        navigate("/");
      }
    } catch (error) {
      toast.error(error?.response?.data?.message || "Failed to publish post");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-6 space-y-6">
      {/* Studio Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-xs font-bold mb-1.5">
            <Wand2 size={13} />
            Snapgram Exclusive Tool
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
            Creator Photo Studio
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Apply pro color grades, generate smart captions, and publish directly.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <Button
            type="button"
            variant="outline"
            onClick={resetEdits}
            className="rounded-xl border-slate-200 dark:border-slate-700 cursor-pointer gap-1.5"
          >
            <RotateCcw size={15} />
            Reset
          </Button>
          <Button
            type="button"
            variant="outline"
            disabled={!imageSrc}
            onClick={handleDownload}
            className="rounded-xl border-slate-200 dark:border-slate-700 cursor-pointer gap-1.5"
          >
            <Download size={15} />
            Export
          </Button>
        </div>
      </div>

      {/* Main Studio Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Canvas / Preview Stage */}
        <div className="lg:col-span-7 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/80 dark:border-slate-800 p-4 sm:p-6 flex flex-col items-center justify-center min-h-[420px]">
          {imageSrc ? (
            <div className="w-full space-y-4">
              <div className="rounded-2xl overflow-hidden bg-slate-950 flex items-center justify-center max-h-[420px]">
                <img
                  src={imageSrc}
                  alt="Studio preview"
                  style={{ filter: computedFilter }}
                  className="max-h-[420px] w-full object-contain transition-all duration-150"
                />
              </div>
              <div className="flex justify-center">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => fileRef.current.click()}
                  className="rounded-xl text-xs font-semibold cursor-pointer gap-1.5"
                >
                  <Upload size={14} />
                  Replace Photo
                </Button>
              </div>
            </div>
          ) : (
            <div
              onClick={() => fileRef.current.click()}
              className="w-full h-80 rounded-2xl border-2 border-dashed border-slate-200 dark:border-slate-700 hover:border-emerald-500 bg-slate-50/70 dark:bg-slate-950/50 flex flex-col items-center justify-center gap-3 cursor-pointer transition-colors"
            >
              <div className="w-14 h-14 rounded-2xl snap-gradient text-white flex items-center justify-center shadow-lg shadow-emerald-500/20">
                <ImagePlus size={26} />
              </div>
              <p className="font-bold text-slate-800 dark:text-white">Drop or click to load a photo</p>
              <p className="text-xs text-slate-400">Edit with live filters &amp; publish to your feed</p>
            </div>
          )}
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            className="hidden"
          />
        </div>

        {/* Controls Panel */}
        <div className="lg:col-span-5 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/80 dark:border-slate-800 p-5 sm:p-6 space-y-6">
          {/* Filter Presets */}
          <div className="space-y-2.5">
            <h2 className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-2">
              <Sparkles size={16} className="text-emerald-500" />
              Color Presets
            </h2>
            <div className="grid grid-cols-2 gap-2">
              {FILTER_PRESETS.map((preset) => (
                <button
                  key={preset.name}
                  type="button"
                  onClick={() => setSelectedPreset(preset)}
                  className={`px-3 py-2 rounded-xl text-xs font-semibold text-left transition-all cursor-pointer border ${
                    selectedPreset.name === preset.name
                      ? "snap-gradient-btn text-white border-transparent shadow-sm"
                      : "bg-slate-50 dark:bg-slate-800/70 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-emerald-400"
                  }`}
                >
                  {preset.name}
                </button>
              ))}
            </div>
          </div>

          {/* Sliders */}
          <div className="space-y-3 pt-2 border-t border-slate-100 dark:border-slate-800">
            <h2 className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-2">
              <Sliders size={16} className="text-cyan-500" />
              Fine Tune
            </h2>
            {[
              { label: "Brightness", value: brightness, setter: setBrightness },
              { label: "Contrast", value: contrast, setter: setContrast },
              { label: "Vibrance", value: saturate, setter: setSaturate },
            ].map((item) => (
              <div key={item.label} className="space-y-1">
                <div className="flex justify-between text-xs font-medium text-slate-500 dark:text-slate-400">
                  <span>{item.label}</span>
                  <span>{item.value}%</span>
                </div>
                <input
                  type="range"
                  min={50}
                  max={160}
                  value={item.value}
                  onChange={(e) => item.setter(Number(e.target.value))}
                  className="w-full accent-emerald-500 cursor-pointer"
                />
              </div>
            ))}
          </div>

          {/* Smart Caption Lab */}
          <div className="space-y-2.5 pt-2 border-t border-slate-100 dark:border-slate-800">
            <div className="flex items-center justify-between">
              <h2 className="font-bold text-sm text-slate-900 dark:text-white">Smart Caption Lab</h2>
              <span className="text-[11px] text-slate-400">1-click ideas</span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {Object.keys(CAPTION_IDEAS).map((mood) => (
                <button
                  key={mood}
                  type="button"
                  onClick={() => setCaption(CAPTION_IDEAS[mood])}
                  className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-500/20 transition cursor-pointer"
                >
                  + {mood}
                </button>
              ))}
            </div>
            <Textarea
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              rows={3}
              placeholder="Write your caption or pick a mood above..."
              className="rounded-2xl border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/60 text-sm resize-none"
            />
          </div>

          <Button
            type="button"
            disabled={!imageSrc || loading}
            onClick={handlePublish}
            className="w-full h-11 rounded-2xl snap-gradient-btn text-white font-bold shadow-lg shadow-emerald-500/20 cursor-pointer"
          >
            {loading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Publishing...
              </>
            ) : (
              "Publish to Snapgram"
            )}
          </Button>
        </div>
      </div>
    </div>
  );
};

export default CreatorStudio;
