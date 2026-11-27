import React, { useEffect, useRef } from 'react';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';
import { Button } from './ui/button';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import useGetAllMessage from '@/hooks/useGetAllMessage';
import useGetRTM from '@/hooks/useGetRTM';

const Messages = ({ selectedUser }) => {
    useGetAllMessage();
    useGetRTM();

    const { messages } = useSelector(store => store.chat);
    const { user } = useSelector(store => store.auth);
    const messageEndRef = useRef(null);

    useEffect(() => {
        if (messageEndRef.current) {
            messageEndRef.current.scrollIntoView({ behavior: 'smooth' });
        }
    }, [messages]);

    return (
        <div className="overflow-y-auto flex-1 p-5 space-y-6">
            {/* Profile Header */}
            <div className="flex justify-center pt-2 pb-4 border-b border-slate-200/60">
                <div className="flex flex-col items-center justify-center text-center">
                    <div className="story-ring rounded-full p-[2.5px]">
                        <div className="bg-white p-[2px] rounded-full">
                            <Avatar className="h-20 w-20">
                                <AvatarImage src={selectedUser?.profilePicture || ""} alt="profile" />
                                <AvatarFallback className="bg-gradient-to-br from-pink-100 to-violet-100 text-pink-700 font-bold text-xl">
                                    {selectedUser?.username?.charAt(0).toUpperCase() || "?"}
                                </AvatarFallback>
                            </Avatar>
                        </div>
                    </div>
                    <span className="mt-2.5 font-bold text-base text-slate-900">{selectedUser?.username || "Unknown User"}</span>
                    <Link to={`/profile/${selectedUser?._id}`}>
                        <Button className="h-8 mt-2 rounded-xl text-xs font-semibold cursor-pointer" variant="outline">
                            View Profile
                        </Button>
                    </Link>
                </div>
            </div>

            {/* Messages */}
            <div className="flex flex-col gap-2.5">
                {messages?.length > 0 ? (
                    messages.map((msg) => {
                        const isMine = msg.senderId === user?._id;
                        return (
                            <div key={msg._id} className={`flex ${isMine ? 'justify-end' : 'justify-start'}`}>
                                <div
                                    className={`px-4 py-2.5 rounded-2xl max-w-xs sm:max-w-md break-words text-sm shadow-xs ${
                                        isMine
                                            ? 'snap-gradient-btn text-white rounded-br-sm'
                                            : 'bg-white border border-slate-200/80 text-slate-800 rounded-bl-sm'
                                    }`}
                                >
                                    {msg.message}
                                </div>
                            </div>
                        );
                    })
                ) : (
                    <div className="flex flex-col items-center justify-center py-8 text-center">
                        <span className="text-slate-500 text-sm font-medium">No messages yet</span>
                        <p className="text-slate-400 text-xs mt-1">
                            Say hello to {selectedUser?.username}!
                        </p>
                    </div>
                )}
                <div ref={messageEndRef} />
            </div>
        </div>
    );
};

export default Messages;
