import React, { useRef, useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from './ui/dialog';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';
import { Textarea } from './ui/textarea';
import { Button } from './ui/button';
import { readFileAsDataURL } from '@/lib/utils';
import { ImagePlus, Loader2, X } from 'lucide-react';
import { toast } from 'sonner';
import axios from 'axios';
import { useDispatch, useSelector } from 'react-redux';
import { setPosts } from '@/redux/postSlice';

const CreatePost = ({ open, setOpen }) => {
  const imageRef = useRef();
  const [file, setFile] = useState(null);
  const [caption, setCaption] = useState('');
  const [imagePreview, setImagePreview] = useState('');
  const [loading, setLoading] = useState(false);

  const { user } = useSelector(store => store.auth);
  const { posts } = useSelector(store => store.post);
  const dispatch = useDispatch();

  const fileChangeHandler = async (e) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      if (!selectedFile.type.startsWith('image/')) {
        toast.error('Only images are allowed!');
        return;
      }
      setFile(selectedFile);
      const dataUri = await readFileAsDataURL(selectedFile);
      setImagePreview(dataUri);
    }
  };

  const clearImageHandler = () => {
    setFile(null);
    setImagePreview('');
  };

  const createPostHandler = async () => {
    if (!caption.trim() && !imagePreview) {
      toast.error('Post cannot be empty! Add a caption or an image.');
      return;
    }

    const formData = new FormData();
    formData.append('caption', caption);
    if (imagePreview) formData.append('image', file);

    try {
      setLoading(true);
      const res = await axios.post('http://localhost:8000/api/v1/post/addpost', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
        withCredentials: true
      });

      if (res.data.success) {
        dispatch(setPosts([res.data.post, ...posts]));
        toast.success(res.data.message);
        setCaption('');
        setImagePreview('');
        setFile(null);
        setOpen(false);
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="sm:max-w-md rounded-3xl p-6 bg-white">
        <DialogHeader>
          <DialogTitle className="text-center font-bold text-lg text-slate-900">
            Create New Post
          </DialogTitle>
        </DialogHeader>

        {/* User Info */}
        <div className="flex gap-3 items-center pt-1">
          <Avatar className="w-10 h-10 ring-2 ring-pink-100">
            <AvatarImage src={user?.profilePicture} alt="User Profile" />
            <AvatarFallback className="bg-gradient-to-br from-pink-500 to-violet-600 text-white font-bold text-xs">
              {user?.username?.[0]?.toUpperCase() || "U"}
            </AvatarFallback>
          </Avatar>
          <div>
            <h2 className="font-semibold text-sm text-slate-900">{user?.username}</h2>
            <p className="text-slate-400 text-xs">{user?.bio || 'Sharing a moment'}</p>
          </div>
        </div>

        {/* Caption Input */}
        <Textarea
          value={caption}
          onChange={(e) => setCaption(e.target.value)}
          rows={3}
          className="focus-visible:ring-pink-500/20 border-slate-200 rounded-2xl bg-slate-50/60 resize-none text-sm"
          placeholder="Write a caption for your post..."
        />

        {/* Image Preview or Upload Dropzone */}
        {imagePreview ? (
          <div className="relative w-full h-64 rounded-2xl overflow-hidden bg-slate-100 border border-slate-200">
            <img src={imagePreview} alt="Preview" className="object-cover h-full w-full" />
            <button
              type="button"
              onClick={clearImageHandler}
              className="absolute top-2.5 right-2.5 bg-slate-900/75 hover:bg-slate-900 p-1.5 rounded-full text-white cursor-pointer transition"
            >
              <X size={16} />
            </button>
          </div>
        ) : (
          <div
            onClick={() => imageRef.current.click()}
            className="w-full h-44 rounded-2xl border-2 border-dashed border-slate-200 hover:border-pink-400 bg-slate-50/60 hover:bg-pink-50/30 flex flex-col items-center justify-center gap-2 cursor-pointer transition-colors"
          >
            <div className="w-11 h-11 rounded-2xl bg-pink-50 text-pink-500 flex items-center justify-center">
              <ImagePlus size={22} />
            </div>
            <p className="text-sm font-semibold text-slate-700">Click to select a photo</p>
            <p className="text-xs text-slate-400">PNG, JPG, WEBP supported</p>
          </div>
        )}

        <input ref={imageRef} type="file" accept="image/*" className="hidden" onChange={fileChangeHandler} />

        {/* Buttons */}
        <div className="flex items-center gap-2.5 pt-1">
          <Button
            type="button"
            variant="outline"
            onClick={() => imageRef.current.click()}
            className="flex-1 rounded-xl border-slate-200 font-semibold cursor-pointer"
          >
            {imagePreview ? "Change Photo" : "Browse Files"}
          </Button>

          {imagePreview && (
            <Button
              type="button"
              disabled={loading}
              onClick={createPostHandler}
              className="flex-1 rounded-xl snap-gradient-btn text-white font-semibold shadow-md shadow-pink-500/20 cursor-pointer"
            >
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Posting...
                </>
              ) : (
                "Share Post"
              )}
            </Button>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default CreatePost;
