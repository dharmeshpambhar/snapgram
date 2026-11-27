import React, { useState } from "react";
import { Copy, Send } from "lucide-react";
import { toast } from "sonner";
import { Button } from "./ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "./ui/dialog";

const ShareButton = ({ postId }) => {
  const [open, setOpen] = useState(false);
  const postUrl = `${window.location.origin}/post/${postId}`;

  const sharePost = (platform) => {
    const shareLinks = {
      twitter: `https://twitter.com/intent/tweet?url=${encodeURIComponent(postUrl)}&text=Check+out+this+amazing+post!`,
      facebook: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(postUrl)}`,
      whatsapp: `https://wa.me/?text=${encodeURIComponent(postUrl)}`,
      linkedin: `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(postUrl)}`,
      telegram: `https://t.me/share/url?url=${encodeURIComponent(postUrl)}&text=Check+this+out!`,
    };

    if (platform in shareLinks) {
      window.open(shareLinks[platform], "_blank");
    } else {
      navigator.clipboard.writeText(postUrl)
        .then(() => toast.success("Post link copied!"))
        .catch(() => toast.error("Failed to copy link."));
    }

    setOpen(false);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <button type="button" className="cursor-pointer flex items-center" aria-label="Share post">
          <Send size={21} />
        </button>
      </DialogTrigger>

      <DialogContent className="sm:max-w-xs p-5 bg-white rounded-3xl shadow-xl">
        <DialogHeader>
          <DialogTitle className="text-base font-bold text-slate-900">Share this post</DialogTitle>
        </DialogHeader>

        <div className="grid grid-cols-2 gap-2.5 mt-2">
          <Button onClick={() => sharePost("twitter")} variant="outline" className="rounded-xl cursor-pointer">Twitter / X</Button>
          <Button onClick={() => sharePost("facebook")} variant="outline" className="rounded-xl cursor-pointer">Facebook</Button>
          <Button onClick={() => sharePost("whatsapp")} variant="outline" className="rounded-xl cursor-pointer">WhatsApp</Button>
          <Button onClick={() => sharePost("linkedin")} variant="outline" className="rounded-xl cursor-pointer">LinkedIn</Button>
          <Button onClick={() => sharePost("telegram")} variant="outline" className="rounded-xl cursor-pointer">Telegram</Button>
          <Button onClick={() => sharePost()} className="rounded-xl snap-gradient-btn text-white cursor-pointer">
            <Copy size={14} className="mr-1.5" />
            Copy Link
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default ShareButton;
