import React, { useRef, useState } from 'react';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';
import { useDispatch, useSelector } from 'react-redux';
import { Button } from './ui/button';
import { Textarea } from './ui/textarea';
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import axios from 'axios';
import { Camera, Loader2, X } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { setAuthUser } from '@/redux/authSlice';

const EditProfile = () => {
    const imageRef = useRef();
    const { user } = useSelector(store => store.auth);
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();
    const dispatch = useDispatch();
    const [imagePreview, setImagePreview] = useState(user?.profilePicture);
    const [input, setInput] = useState({
        profilePhoto: user?.profilePicture,
        bio: user?.bio || '',
        gender: user?.gender || ''
    });

    const selectChangeHandler = (value) => {
        setInput({ ...input, gender: value });
    };

    const fileChangeHandler = (e) => {
        const file = e.target.files?.[0];
        if (file) {
            if (!file.type.startsWith('image/')) {
                toast.error('Only images are allowed!');
                return;
            }
            setInput({ ...input, profilePhoto: file });
            setImagePreview(URL.createObjectURL(file));
        }
    };

    const removeImageHandler = () => {
        setInput({ ...input, profilePhoto: null });
        setImagePreview(null);
    };

    const editProfileHandler = async () => {
        if (!input.bio.trim()) {
            toast.error('Bio cannot be empty!');
            return;
        }

        if (!input.gender) {
            toast.error('Please select a gender!');
            return;
        }

        const formData = new FormData();
        formData.append("bio", input.bio);
        formData.append("gender", input.gender);
        if (input.profilePhoto instanceof File) {
            formData.append("profilePhoto", input.profilePhoto);
        }

        try {
            setLoading(true);
            const res = await axios.post('http://localhost:8000/api/v1/user/profile/edit', formData, {
                headers: { 'Content-Type': 'multipart/form-data' },
                withCredentials: true
            });

            if (res.data.success) {
                const updatedUserData = {
                    ...user,
                    bio: res.data.user?.bio,
                    profilePicture: res.data.user?.profilePicture,
                    gender: res.data.user?.gender
                };
                dispatch(setAuthUser(updatedUserData));
                navigate(`/profile/${user?._id}`);
                toast.success(res.data.message);
            }
        } catch (error) {
            console.error(error);
            toast.error(error.response?.data?.message || 'Something went wrong');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="max-w-2xl mx-auto px-4 sm:px-6 py-8">
            <div className="bg-white rounded-3xl border border-slate-200/80 shadow-xs p-6 sm:p-8 space-y-6">
                <div>
                    <h1 className="font-bold text-2xl text-slate-900">Edit Profile</h1>
                    <p className="text-sm text-slate-500 mt-1">Customize how others see you on Snapgram</p>
                </div>

                {/* Profile Picture Section */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-50 border border-slate-200/70 rounded-2xl p-4">
                    <div className="flex items-center gap-4">
                        <div className="relative">
                            <Avatar className="w-16 h-16 ring-2 ring-white shadow-sm">
                                <AvatarImage src={imagePreview || ""} alt="Profile" />
                                <AvatarFallback className="bg-gradient-to-br from-pink-500 to-violet-600 text-white font-bold text-lg">
                                    {user?.username?.[0]?.toUpperCase() || "U"}
                                </AvatarFallback>
                            </Avatar>
                            {imagePreview && (
                                <button
                                    type="button"
                                    onClick={removeImageHandler}
                                    className="absolute -top-1 -right-1 bg-slate-900/80 hover:bg-slate-900 p-1 rounded-full text-white cursor-pointer transition"
                                >
                                    <X size={12} />
                                </button>
                            )}
                        </div>
                        <div>
                            <h2 className="font-bold text-sm text-slate-900">{user?.username}</h2>
                            <p className="text-slate-500 text-xs mt-0.5 line-clamp-1">{user?.bio || 'Add a bio below'}</p>
                        </div>
                    </div>
                    <input ref={imageRef} type="file" onChange={fileChangeHandler} className="hidden" />
                    <Button
                        type="button"
                        onClick={() => imageRef?.current.click()}
                        variant="outline"
                        className="rounded-xl border-slate-200 bg-white hover:bg-slate-100 font-semibold gap-2 cursor-pointer"
                    >
                        <Camera size={15} />
                        Change Photo
                    </Button>
                </div>

                {/* Bio Input */}
                <div className="space-y-2">
                    <label className="block font-semibold text-sm text-slate-800">Bio</label>
                    <Textarea
                        value={input.bio}
                        onChange={(e) => setInput({ ...input, bio: e.target.value })}
                        name="bio"
                        rows={4}
                        className="rounded-xl border-slate-200 bg-slate-50/50 focus:bg-white focus-visible:ring-pink-500/30 resize-none"
                        placeholder="Write something about yourself..."
                    />
                </div>

                {/* Gender Selection */}
                <div className="space-y-2">
                    <label className="block font-semibold text-sm text-slate-800">Gender</label>
                    <Select value={input.gender} onValueChange={selectChangeHandler}>
                        <SelectTrigger className="w-full sm:w-56 h-11 rounded-xl border-slate-200 bg-slate-50/50">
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

                {/* Submit Button */}
                <div className="flex justify-end gap-3 pt-2 border-t border-slate-100">
                    <Button
                        type="button"
                        variant="ghost"
                        onClick={() => navigate(`/profile/${user?._id}`)}
                        className="rounded-xl cursor-pointer"
                    >
                        Cancel
                    </Button>
                    <Button
                        type="button"
                        disabled={loading}
                        onClick={editProfileHandler}
                        className="rounded-xl snap-gradient-btn text-white font-semibold px-6 shadow-md shadow-pink-500/20 cursor-pointer"
                    >
                        {loading ? (
                            <>
                                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                Saving...
                            </>
                        ) : (
                            "Save Changes"
                        )}
                    </Button>
                </div>
            </div>
        </div>
    );
};

export default EditProfile;
