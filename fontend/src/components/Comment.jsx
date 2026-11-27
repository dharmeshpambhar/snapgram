import React from 'react';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';

const Comment = ({ comment }) => {
    if (!comment) return null;

    const { author, text } = comment;
    const username = author?.username || "Unknown User";
    const profilePicture = author?.profilePicture || "";
    const initial = username.charAt(0).toUpperCase() || "?";

    return (
        <div className="flex gap-3 items-start py-1">
            <Avatar className="w-8 h-8 ring-1 ring-slate-200 shrink-0">
                <AvatarImage src={profilePicture} alt={`${username}'s profile`} />
                <AvatarFallback className="bg-gradient-to-br from-pink-100 to-violet-100 text-pink-700 font-bold text-xs">
                    {initial}
                </AvatarFallback>
            </Avatar>
            <div className="bg-slate-50 rounded-2xl px-3.5 py-2 flex-1">
                <span className="font-semibold text-xs text-slate-900 block">{username}</span>
                <p className="text-sm text-slate-700 leading-snug mt-0.5">
                    {text || "No comment text available"}
                </p>
            </div>
        </div>
    );
};

export default Comment;
