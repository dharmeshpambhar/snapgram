import React, { useEffect, useState } from 'react';
import { Dialog, DialogContent, DialogTrigger } from './ui/dialog';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';
import { Link } from 'react-router-dom';
import { MoreHorizontal } from 'lucide-react';
import { Button } from './ui/button';
import { useDispatch, useSelector } from 'react-redux';
import Comment from './Comment';
import axios from 'axios';
import { toast } from 'sonner';
import { setPosts } from '@/redux/postSlice';

const CommentDialog = ({ open, setOpen }) => {
    const [text, setText] = useState("");
    const { selectedPost, posts } = useSelector(store => store.post);
    const [comment, setComment] = useState([]);
    const dispatch = useDispatch();

    useEffect(() => {
        if (selectedPost) {
            setComment(selectedPost?.comments || []);
        }
    }, [selectedPost]);

    const changeEventHandler = (e) => {
        setText(e.target.value);
    };

    const sendMessageHandler = async () => {
        if (!text.trim()) return;

        try {
            const res = await axios.post(
                `http://localhost:8000/api/v1/post/${selectedPost?._id}/comment`,
                { text: text.trim() },
                {
                    headers: { 'Content-Type': 'application/json' },
                    withCredentials: true,
                }
            );

            if (res.data.success) {
                const updatedComments = [...comment, res.data.comment];
                setComment(updatedComments);

                const updatedPosts = posts.map(p =>
                    p._id === selectedPost?._id ? { ...p, comments: updatedComments } : p
                );

                dispatch(setPosts(updatedPosts));
                toast.success(res.data.message);
                setText("");
            }
        } catch (error) {
            console.log(error);
            toast.error("Failed to post comment");
        }
    };

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogContent className="max-w-4xl p-0 overflow-hidden rounded-3xl border-slate-200">
                <div className="flex flex-col md:flex-row max-h-[85vh]">
                    {/* Post Image Section */}
                    <div className="md:w-1/2 bg-slate-950 flex justify-center items-center">
                        <img
                            src={selectedPost?.image || ""}
                            alt="post_img"
                            className="w-full h-72 md:h-[500px] object-cover"
                        />
                    </div>

                    {/* Comments Section */}
                    <div className="md:w-1/2 flex flex-col justify-between bg-white">
                        {/* Post Author Info */}
                        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
                            <div className="flex gap-3 items-center">
                                <Link to={`/profile/${selectedPost?.author?._id}`}>
                                    <Avatar className="w-9 h-9 ring-2 ring-pink-100">
                                        <AvatarImage src={selectedPost?.author?.profilePicture || ""} />
                                        <AvatarFallback className="bg-gradient-to-br from-pink-100 to-violet-100 text-pink-700 font-bold text-xs">
                                            {selectedPost?.author?.username?.slice(0, 2).toUpperCase() || "U"}
                                        </AvatarFallback>
                                    </Avatar>
                                </Link>
                                <div>
                                    <Link
                                        to={`/profile/${selectedPost?.author?._id}`}
                                        className="font-semibold text-sm text-slate-900 hover:text-pink-600"
                                    >
                                        {selectedPost?.author?.username || "Unknown"}
                                    </Link>
                                </div>
                            </div>

                            <Dialog>
                                <DialogTrigger asChild>
                                    <button type="button" className="p-1.5 rounded-full hover:bg-slate-100 text-slate-500 cursor-pointer">
                                        <MoreHorizontal size={18} />
                                    </button>
                                </DialogTrigger>
                                <DialogContent className="sm:max-w-xs rounded-2xl p-2 flex flex-col gap-1 text-sm text-center">
                                    <Button variant="ghost" className="text-rose-600 font-semibold rounded-xl">Unfollow</Button>
                                    <Button variant="ghost" className="rounded-xl">Add to Favorite</Button>
                                </DialogContent>
                            </Dialog>
                        </div>

                        {/* Comments List */}
                        <div className="flex-1 overflow-y-auto max-h-80 md:max-h-96 px-5 py-3 space-y-3">
                            {comment.length > 0 ? (
                                comment.map((c) => <Comment key={c._id} comment={c} />)
                            ) : (
                                <p className="text-center text-slate-400 text-sm py-10">
                                    No comments yet. Be the first to say something!
                                </p>
                            )}
                        </div>

                        {/* Comment Input */}
                        <div className="p-4 border-t border-slate-100 bg-slate-50/50">
                            <div className="flex items-center gap-2">
                                <input
                                    type="text"
                                    value={text}
                                    onChange={changeEventHandler}
                                    onKeyDown={(e) => {
                                        if (e.key === 'Enter') sendMessageHandler();
                                    }}
                                    placeholder="Add a comment..."
                                    className="w-full outline-none bg-white border text-sm border-slate-200 px-3.5 py-2 rounded-xl focus:border-pink-400 transition"
                                />
                                <Button
                                    onClick={sendMessageHandler}
                                    disabled={!text.trim()}
                                    className="rounded-xl snap-gradient-btn text-white font-semibold cursor-pointer disabled:opacity-40"
                                >
                                    Post
                                </Button>
                            </div>
                        </div>
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    );
};

export default CommentDialog;
