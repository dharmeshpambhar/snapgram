import React, { useState, useMemo } from 'react';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';
import { Dialog, DialogContent, DialogTrigger } from './ui/dialog';
import { Bookmark, Copy, Download, Maximize2, MessageCircle, MoreHorizontal, X } from 'lucide-react';
import { Button } from './ui/button';
import { FaBookmark, FaHeart, FaRegHeart } from "react-icons/fa";
import CommentDialog from './CommentDialog';
import { useDispatch, useSelector } from 'react-redux';
import axios from 'axios';
import { toast } from 'sonner';
import { setPosts, setselectedPost } from '@/redux/postSlice';
import { Badge } from './ui/badge';
import ShareButton from "./ShareButton";
import { Link } from 'react-router-dom';

const QUICK_REACTIONS = ["🔥", "😍", "👏", "✨"];

const Post = ({ post, compact = false }) => {
    const dispatch = useDispatch();
    const { user } = useSelector(store => store.auth);
    const { posts } = useSelector(store => store.post);

    const [text, setText] = useState("");
    const [open, setOpen] = useState(false);
    const [focusOpen, setFocusOpen] = useState(false);
    const [bookmarked, setBookmarked] = useState(
        () => user?.bookmarks?.includes(post?._id) || false
    );
    const [showHeartBurst, setShowHeartBurst] = useState(false);
    const [myReaction, setMyReaction] = useState(null);

    const liked = useMemo(() => post?.likes?.includes(user?._id), [post, user]);
    const [postLike, setPostLike] = useState(post?.likes?.length || 0);
    const [comment, setComment] = useState(post?.comments || []);

    if (!post) return null;

    const handleInputChange = (e) => setText(e.target.value);

    const handleLikeToggle = async () => {
        try {
            const action = liked ? 'dislike' : 'like';
            const res = await axios.get(`http://localhost:8000/api/v1/post/${post?._id}/${action}`, { withCredentials: true });

            if (res.data.success) {
                const updatedLikes = liked ? postLike - 1 : postLike + 1;
                setPostLike(updatedLikes);

                dispatch(setPosts(posts.map(p =>
                    p._id === post._id ? {
                        ...p,
                        likes: liked ? p.likes.filter(id => id !== user?._id) : [...p.likes, user?._id]
                    } : p
                )));
                toast.success(res.data.message);
            }
        } catch (error) {
            toast.error(error?.response?.data?.message || "Action failed");
        }
    };

    const handleDoubleClickLike = () => {
        setShowHeartBurst(true);
        setTimeout(() => setShowHeartBurst(false), 750);
        if (!liked) {
            handleLikeToggle();
        }
    };

    const handleBookmark = async () => {
        try {
            const res = await axios.get(`http://localhost:8000/api/v1/post/${post?._id}/bookmark`, { withCredentials: true });
            if (res.data.success) {
                setBookmarked(!bookmarked);
                toast.success(res.data.message);
            }
        } catch {
            toast.error("Failed to bookmark post");
        }
    };

    const handleDeletePost = async () => {
        try {
            const res = await axios.delete(`http://localhost:8000/api/v1/post/delete/${post?._id}`, { withCredentials: true });
            if (res.data.success) {
                dispatch(setPosts(posts.filter(p => p?._id !== post?._id)));
                toast.success(res.data.message);
            }
        } catch {
            toast.error("Failed to delete post");
        }
    };

    const handleComment = async () => {
        if (!text.trim()) return;
        try {
            const res = await axios.post(`http://localhost:8000/api/v1/post/${post?._id}/comment`, { text: text.trim() }, {
                headers: { 'Content-Type': 'application/json' },
                withCredentials: true
            });

            if (res.data.success) {
                const newCommentList = [...comment, res.data.comment];
                setComment(newCommentList);

                dispatch(setPosts(posts.map(p =>
                    p._id === post._id ? { ...p, comments: newCommentList } : p
                )));
                toast.success(res.data.message);
                setText("");
            }
        } catch {
            toast.error("Failed to post comment");
        }
    };

    const handleCopyCaption = () => {
        if (!post?.caption) return;
        navigator.clipboard.writeText(post.caption);
        toast.success("Caption copied!");
    };

    const handleDownloadImage = () => {
        if (!post?.image) return;
        const a = document.createElement("a");
        a.href = post.image;
        a.target = "_blank";
        a.download = `snapgram-${post._id}.jpg`;
        a.click();
    };

    return (
        <article className="w-full bg-white dark:bg-slate-900/95 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs hover:shadow-lg transition-all duration-300 overflow-hidden flex flex-col justify-between">
            <div>
                {/* Post Header */}
                <div className="flex items-center justify-between px-4 py-3">
                    <Link to={`/profile/${post?.author?._id}`} className="flex items-center gap-2.5 group min-w-0">
                        <div className="story-ring rounded-full p-[2px] shrink-0">
                            <div className="bg-white dark:bg-slate-900 p-[1.5px] rounded-full">
                                <Avatar className="w-8 h-8">
                                    <AvatarImage src={post?.author?.profilePicture || ""} alt={post?.author?.username} />
                                    <AvatarFallback className="bg-emerald-100 text-emerald-700 text-xs font-bold">
                                        {post?.author?.username?.slice(0, 2).toUpperCase() || "U"}
                                    </AvatarFallback>
                                </Avatar>
                            </div>
                        </div>
                        <div className="flex items-center gap-2 min-w-0">
                            <h2 className="font-semibold text-sm text-slate-900 dark:text-white group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors truncate">
                                {post?.author?.username || "Unknown"}
                            </h2>
                            {user?._id === post?.author?._id && (
                                <Badge variant="secondary" className="text-[10px] px-2 py-0 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 font-semibold">
                                    You
                                </Badge>
                            )}
                        </div>
                    </Link>

                    <div className="flex items-center gap-1">
                        <button
                            type="button"
                            onClick={() => setFocusOpen(true)}
                            title="Focus View"
                            className="p-1.5 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer transition"
                        >
                            <Maximize2 size={15} />
                        </button>
                        <PostOptionsDialog
                            post={post}
                            user={user}
                            onDelete={handleDeletePost}
                            onCopyCaption={handleCopyCaption}
                            onDownload={handleDownloadImage}
                        />
                    </div>
                </div>

                {/* Post Image with Double-Click to Like */}
                <div
                    onDoubleClick={handleDoubleClickLike}
                    className="relative bg-slate-100 dark:bg-slate-950 select-none cursor-pointer overflow-hidden"
                >
                    <img
                        className={`w-full object-cover ${compact ? "aspect-[4/3]" : "aspect-square"}`}
                        src={post?.image || ""}
                        alt={post?.caption || "post_img"}
                    />
                    {showHeartBurst && (
                        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                            <FaHeart size={84} className="text-white drop-shadow-2xl animate-heart-pop" />
                        </div>
                    )}
                </div>
            </div>

            {/* Actions & Details */}
            <div className="px-4 pt-3 pb-3.5 space-y-2.5">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3.5">
                        <button
                            type="button"
                            onClick={handleLikeToggle}
                            className="cursor-pointer transition-transform active:scale-125"
                            aria-label="Like post"
                        >
                            {liked ? (
                                <FaHeart size={21} className="text-rose-500" />
                            ) : (
                                <FaRegHeart size={21} className="text-slate-700 dark:text-slate-300 hover:text-rose-500 transition-colors" />
                            )}
                        </button>
                        <button
                            type="button"
                            onClick={() => { dispatch(setselectedPost(post)); setOpen(true); }}
                            className="cursor-pointer text-slate-700 dark:text-slate-300 hover:text-emerald-600 transition-colors"
                            aria-label="Comment on post"
                        >
                            <MessageCircle size={21} />
                        </button>
                        <div className="text-slate-700 dark:text-slate-300 hover:text-cyan-600 transition-colors cursor-pointer flex items-center">
                            <ShareButton postId={post._id} />
                        </div>
                    </div>

                    {/* Quick Emoji Reactions (Unique Snapgram Feature) */}
                    <div className="flex items-center gap-1 bg-slate-100/80 dark:bg-slate-800/80 rounded-full px-2 py-0.5">
                        {QUICK_REACTIONS.map((emoji) => (
                            <button
                                key={emoji}
                                type="button"
                                onClick={() => {
                                    setMyReaction(myReaction === emoji ? null : emoji);
                                    toast.success(`Reacted ${emoji}`);
                                }}
                                className={`text-xs px-1 py-0.5 rounded-full cursor-pointer transition-transform hover:scale-125 ${
                                    myReaction === emoji ? "bg-white dark:bg-slate-700 shadow-xs scale-110" : "opacity-80 hover:opacity-100"
                                }`}
                            >
                                {emoji}
                            </button>
                        ))}
                    </div>

                    <button
                        type="button"
                        onClick={handleBookmark}
                        className="cursor-pointer text-slate-700 dark:text-slate-300 hover:text-amber-500 transition-colors"
                        aria-label="Bookmark post"
                    >
                        {bookmarked ? (
                            <FaBookmark size={18} className="text-amber-500" />
                        ) : (
                            <Bookmark size={20} />
                        )}
                    </button>
                </div>

                {/* Likes Count */}
                <p className="font-bold text-xs text-slate-900 dark:text-white">
                    {postLike} {postLike === 1 ? 'like' : 'likes'}
                    {myReaction && <span className="ml-2 text-slate-500 font-normal">• You reacted {myReaction}</span>}
                </p>

                {/* Caption */}
                {post?.caption && (
                    <p className={`text-sm text-slate-700 dark:text-slate-300 leading-relaxed ${compact ? "line-clamp-2" : ""}`}>
                        <Link
                            to={`/profile/${post?.author?._id}`}
                            className="font-semibold text-slate-900 dark:text-white mr-2 hover:underline"
                        >
                            {post?.author?.username || "Unknown"}
                        </Link>
                        {post?.caption}
                    </p>
                )}

                {/* Comments Trigger */}
                {comment.length > 0 && (
                    <button
                        type="button"
                        onClick={() => { dispatch(setselectedPost(post)); setOpen(true); }}
                        className="cursor-pointer text-xs font-medium text-slate-400 hover:text-emerald-600 transition-colors block"
                    >
                        View all {comment.length} {comment.length === 1 ? 'comment' : 'comments'}
                    </button>
                )}

                <CommentDialog open={open} setOpen={setOpen} />

                {/* Add Comment Input */}
                <div className="flex items-center gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                    <input
                        type="text"
                        placeholder="Add a comment..."
                        value={text}
                        onChange={handleInputChange}
                        onKeyDown={(e) => {
                            if (e.key === 'Enter') handleComment();
                        }}
                        className="outline-none text-xs w-full bg-transparent text-slate-800 dark:text-slate-200 placeholder:text-slate-400 py-1"
                    />
                    {text.trim() && (
                        <button
                            type="button"
                            onClick={handleComment}
                            className="text-xs font-bold text-emerald-600 dark:text-emerald-400 hover:underline cursor-pointer shrink-0"
                        >
                            Post
                        </button>
                    )}
                </div>
            </div>

            {/* Focus Lightbox */}
            {focusOpen && (
                <div
                    onClick={() => setFocusOpen(false)}
                    className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-4"
                >
                    <button
                        type="button"
                        onClick={() => setFocusOpen(false)}
                        className="absolute top-5 right-5 p-2 rounded-full bg-white/10 hover:bg-white/20 text-white cursor-pointer"
                    >
                        <X size={22} />
                    </button>
                    <img
                        src={post.image}
                        alt={post.caption || "Focus view"}
                        onClick={(e) => e.stopPropagation()}
                        className="max-h-[90vh] max-w-[92vw] rounded-2xl object-contain shadow-2xl"
                    />
                </div>
            )}
        </article>
    );
};

const PostOptionsDialog = ({ post, user, onDelete, onCopyCaption, onDownload }) => (
    <Dialog>
        <DialogTrigger asChild>
            <button type="button" className="p-1.5 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 cursor-pointer transition">
                <MoreHorizontal size={18} />
            </button>
        </DialogTrigger>
        <DialogContent className="sm:max-w-xs rounded-2xl p-2 flex flex-col gap-1 text-sm text-center dark:bg-slate-900 dark:border-slate-800">
            <Button variant="ghost" onClick={onCopyCaption} className="rounded-xl gap-2 cursor-pointer">
                <Copy size={15} /> Copy Caption
            </Button>
            <Button variant="ghost" onClick={onDownload} className="rounded-xl gap-2 cursor-pointer">
                <Download size={15} /> Open / Save Image
            </Button>
            {user && user?._id === post?.author?._id && (
                <Button variant="ghost" onClick={onDelete} className="text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 font-semibold rounded-xl cursor-pointer">
                    Delete Post
                </Button>
            )}
        </DialogContent>
    </Dialog>
);

export default Post;
