import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';
import { setSelectedUser, setSuggestedUsers } from '@/redux/authSlice';
import { MessageCircleCode, Search, Send } from 'lucide-react';
import { Input } from './ui/input';
import { Button } from './ui/button';
import Messages from './Messages';
import { setMessages } from '@/redux/chatSlice';
import axios from 'axios';
import { toast } from 'sonner';

const ChatPage = () => {
    const [textMessage, setTextMessage] = useState("");
    const [filter, setFilter] = useState("");
    const dispatch = useDispatch();

    const { user, suggestedUsers = [], selectedUser } = useSelector(store => store.auth);
    const { onlineUsers, messages } = useSelector(store => store.chat);

    useEffect(() => {
        const fetchSuggestedUsers = async () => {
            try {
                const res = await axios.get('http://localhost:8000/api/v1/user/suggested', { withCredentials: true });
                if (res.data.success) {
                    dispatch(setSuggestedUsers(res.data.users));
                }
            } catch (error) {
                console.error("Error fetching suggested users:", error);
            }
        };

        fetchSuggestedUsers();
    }, [dispatch]);

    const sendMessageHandler = async () => {
        if (!textMessage.trim() || !selectedUser) return;

        try {
            const res = await axios.post(
                `http://localhost:8000/api/v1/message/send/${selectedUser._id}`,
                { textMessage: textMessage.trim() },
                {
                    headers: { 'Content-Type': 'application/json' },
                    withCredentials: true,
                }
            );

            if (res.data.success) {
                dispatch(setMessages([...messages, res.data.newMessage]));
                setTextMessage("");
            }
        } catch (error) {
            toast.error("Failed to send message. Please try again.");
            console.error("Error sending message:", error);
        }
    };

    useEffect(() => {
        return () => {
            dispatch(setSelectedUser(null));
        };
    }, [dispatch]);

    const filteredUsers = suggestedUsers.filter((u) =>
        u.username?.toLowerCase().includes(filter.toLowerCase())
    );

    const isSelectedOnline = selectedUser && onlineUsers.includes(selectedUser._id);

    return (
        <div className="h-[calc(100vh-5rem)] md:h-screen p-0 sm:p-4 md:p-6">
            <div className="flex h-full bg-white sm:rounded-3xl border border-slate-200/80 shadow-xs overflow-hidden">
                {/* Sidebar: Conversations */}
                <section className="w-full sm:w-80 border-r border-slate-200/80 flex flex-col bg-white shrink-0">
                    <div className="p-4 border-b border-slate-100 space-y-3">
                        <div className="flex items-center justify-between">
                            <h1 className="font-bold text-lg text-slate-900">{user?.username || "Messages"}</h1>
                            <span className="text-xs font-semibold text-pink-600 bg-pink-50 px-2.5 py-0.5 rounded-full">
                                {onlineUsers.length} online
                            </span>
                        </div>
                        <div className="relative">
                            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                            <input
                                type="text"
                                value={filter}
                                onChange={(e) => setFilter(e.target.value)}
                                placeholder="Filter conversations..."
                                className="w-full h-9 pl-9 pr-3 text-xs rounded-xl bg-slate-100/80 border border-transparent focus:bg-white focus:border-pink-300 outline-none transition"
                            />
                        </div>
                    </div>

                    <div className="overflow-y-auto flex-1 p-2 space-y-1">
                        {filteredUsers.length > 0 ? (
                            filteredUsers.map((suggestedUser) => {
                                const isOnline = onlineUsers.includes(suggestedUser?._id);
                                const isSelected = selectedUser?._id === suggestedUser._id;
                                return (
                                    <div
                                        key={suggestedUser._id}
                                        onClick={() => dispatch(setSelectedUser(suggestedUser))}
                                        className={`flex gap-3 items-center p-2.5 cursor-pointer rounded-2xl transition-all ${
                                            isSelected
                                                ? "bg-gradient-to-r from-pink-50 to-violet-50 border border-pink-100"
                                                : "hover:bg-slate-50 border border-transparent"
                                        }`}
                                    >
                                        <div className="relative shrink-0">
                                            <Avatar className="w-12 h-12">
                                                <AvatarImage src={suggestedUser.profilePicture || ""} />
                                                <AvatarFallback className="bg-gradient-to-br from-pink-100 to-violet-100 text-pink-700 font-bold text-xs">
                                                    {suggestedUser?.username?.slice(0, 2).toUpperCase() || 'U'}
                                                </AvatarFallback>
                                            </Avatar>
                                            <span
                                                className={`absolute bottom-0 right-0 w-3 h-3 rounded-full border-2 border-white ${
                                                    isOnline ? "bg-emerald-500" : "bg-slate-300"
                                                }`}
                                            />
                                        </div>
                                        <div className="flex flex-col min-w-0">
                                            <span className="font-semibold text-sm text-slate-900 truncate">
                                                {suggestedUser.username}
                                            </span>
                                            <span className={`text-xs font-medium ${isOnline ? 'text-emerald-600' : 'text-slate-400'}`}>
                                                {isOnline ? 'Active now' : 'Offline'}
                                            </span>
                                        </div>
                                    </div>
                                );
                            })
                        ) : (
                            <p className="text-slate-400 text-xs text-center mt-10">No users available.</p>
                        )}
                    </div>
                </section>

                {/* Chat Section */}
                {selectedUser ? (
                    <section className="flex-1 flex flex-col h-full bg-[#F8F9FC]">
                        <div className="flex gap-3 items-center px-5 py-3.5 border-b border-slate-200/80 bg-white/90 backdrop-blur-md">
                            <div className="relative">
                                <Avatar className="w-10 h-10">
                                    <AvatarImage src={selectedUser.profilePicture} alt="profile" />
                                    <AvatarFallback className="bg-gradient-to-br from-pink-100 to-violet-100 text-pink-700 font-bold text-xs">
                                        {selectedUser?.username?.slice(0, 2).toUpperCase() || "U"}
                                    </AvatarFallback>
                                </Avatar>
                                {isSelectedOnline && (
                                    <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-emerald-500 border-2 border-white" />
                                )}
                            </div>
                            <div className="flex flex-col">
                                <span className="font-bold text-sm text-slate-900">{selectedUser.username}</span>
                                <span className={`text-xs ${isSelectedOnline ? 'text-emerald-600' : 'text-slate-400'}`}>
                                    {isSelectedOnline ? 'Online' : 'Offline'}
                                </span>
                            </div>
                        </div>

                        <Messages selectedUser={selectedUser} />

                        <div className="p-4 bg-white border-t border-slate-200/80">
                            <div className="flex items-center gap-2 bg-slate-100/80 rounded-2xl px-3 py-1.5 border border-slate-200/60 focus-within:bg-white focus-within:border-pink-300 transition">
                                <Input
                                    value={textMessage}
                                    onChange={(e) => setTextMessage(e.target.value)}
                                    onKeyDown={(e) => {
                                        if (e.key === 'Enter') sendMessageHandler();
                                    }}
                                    type="text"
                                    className="flex-1 border-none shadow-none bg-transparent focus-visible:ring-0 text-sm h-9"
                                    placeholder="Write a message..."
                                />
                                <Button
                                    onClick={sendMessageHandler}
                                    disabled={!textMessage.trim()}
                                    size="sm"
                                    className="rounded-xl snap-gradient-btn text-white px-4 h-8 cursor-pointer disabled:opacity-40"
                                >
                                    <Send size={14} className="mr-1.5" />
                                    Send
                                </Button>
                            </div>
                        </div>
                    </section>
                ) : (
                    <div className="hidden sm:flex flex-1 flex-col items-center justify-center text-center p-8 bg-[#F8F9FC]">
                        <div className="w-20 h-20 rounded-3xl snap-gradient flex items-center justify-center text-white shadow-lg shadow-pink-500/20 mb-4">
                            <MessageCircleCode size={36} />
                        </div>
                        <h2 className="font-bold text-xl text-slate-900">Your Messages</h2>
                        <p className="text-slate-500 text-sm mt-1 max-w-xs">
                            Select a friend from the list to start a real-time conversation.
                        </p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default ChatPage;
