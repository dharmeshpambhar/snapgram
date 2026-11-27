import React, { useState, useEffect } from 'react';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';
import { useGetProfile } from '@/hooks/useGetUserProfile';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { AtSign, Bookmark, Camera, Globe, Grid3X3, Heart, MapPin, MessageCircle, Settings } from 'lucide-react';
import axios from 'axios';

const Profile = () => {
  const params = useParams();
  const userId = params.id;
  useGetProfile(userId);

  const [activeTab, setActiveTab] = useState('posts');
  const { userProfile, user } = useSelector((store) => store.auth);
  const isLoggedInUserProfile = user?._id === userProfile?._id;
  const navigate = useNavigate();

  const [isFollowing, setIsFollowing] = useState(false);
  const [followersCount, setFollowersCount] = useState(0);

  const handleMessageClick = () => {
    navigate(`/chat`);
  };

  useEffect(() => {
    if (userProfile) {
      setIsFollowing(userProfile.followers?.includes(user?._id));
      setFollowersCount(userProfile.followers?.length || 0);
    }
  }, [userProfile, user]);

  const displayedPost = activeTab === 'posts' ? userProfile?.posts : userProfile?.bookmarks;

  const handleFollowToggle = async () => {
    try {
      const response = await axios.post(
        `http://localhost:8000/api/v1/user/followorunfollow/${userProfile?._id}`,
        {},
        { withCredentials: true }
      );

      if (response.data.success) {
        setIsFollowing(!isFollowing);
        setFollowersCount((prev) => (isFollowing ? prev - 1 : prev + 1));
      }
    } catch (error) {
      console.error('Error following/unfollowing user:', error);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-6">
      {/* Profile Hero Card */}
      <div className="bg-white rounded-3xl border border-slate-200/80 shadow-xs overflow-hidden mb-8">
        {/* Gradient Banner */}
        <div className="h-32 sm:h-44 snap-gradient relative">
          <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent" />
        </div>

        <div className="px-6 sm:px-8 pb-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 -mt-14 sm:-mt-16 mb-6 relative z-10">
            {/* Avatar */}
            <div className="story-ring rounded-full p-[3px] w-fit shadow-lg">
              <div className="bg-white p-1 rounded-full">
                <Avatar className="h-24 w-24 sm:h-32 sm:w-32">
                  <AvatarImage src={userProfile?.profilePicture} alt="profilephoto" />
                  <AvatarFallback className="bg-gradient-to-br from-pink-500 to-violet-600 text-white text-2xl font-bold">
                    {userProfile?.username?.slice(0, 2).toUpperCase() || "U"}
                  </AvatarFallback>
                </Avatar>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-wrap items-center gap-2.5 sm:pb-2">
              {isLoggedInUserProfile ? (
                <Link to="/settings">
                  <Button
                    variant="outline"
                    className="h-9 rounded-xl border-slate-200 hover:bg-slate-50 font-semibold gap-2 cursor-pointer"
                  >
                    <Settings size={15} />
                    Edit profile
                  </Button>
                </Link>
              ) : (
                <>
                  <Button
                    onClick={handleFollowToggle}
                    className={`h-9 rounded-xl font-semibold px-5 cursor-pointer transition-all ${
                      isFollowing
                        ? 'bg-slate-100 hover:bg-slate-200 text-slate-800'
                        : 'snap-gradient-btn text-white shadow-md shadow-pink-500/20'
                    }`}
                  >
                    {isFollowing ? 'Following' : 'Follow'}
                  </Button>
                  {isFollowing && (
                    <Button
                      onClick={handleMessageClick}
                      variant="outline"
                      className="h-9 rounded-xl border-slate-200 hover:bg-slate-50 font-semibold cursor-pointer"
                    >
                      Message
                    </Button>
                  )}
                </>
              )}
            </div>
          </div>

          {/* User Info */}
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="text-2xl font-bold text-slate-900">{userProfile?.username}</h1>
              <Badge variant="secondary" className="bg-slate-100 text-slate-600 rounded-full px-2.5 py-0.5 font-medium">
                <AtSign size={12} className="mr-1" />
                {userProfile?.username}
              </Badge>
            </div>

            <p className="text-slate-600 dark:text-slate-300 text-sm max-w-xl leading-relaxed">
              {userProfile?.bio || 'No bio added yet.'}
            </p>

            {(userProfile?.location || userProfile?.website) && (
              <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500 dark:text-slate-400">
                {userProfile?.location && (
                  <span className="flex items-center gap-1">
                    <MapPin size={13} className="text-emerald-500" />
                    {userProfile.location}
                  </span>
                )}
                {userProfile?.website && (
                  <a
                    href={userProfile.website.startsWith('http') ? userProfile.website : `https://${userProfile.website}`}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-1 text-emerald-600 dark:text-emerald-400 hover:underline"
                  >
                    <Globe size={13} />
                    {userProfile.website}
                  </a>
                )}
              </div>
            )}

            {/* Stats Pills */}
            <div className="flex items-center gap-6 pt-2">
              <div className="flex items-baseline gap-1.5">
                <span className="font-bold text-lg text-slate-900">{userProfile?.posts?.length || 0}</span>
                <span className="text-xs font-medium text-slate-500 uppercase tracking-wide">Posts</span>
              </div>
              <div className="flex items-baseline gap-1.5">
                <span className="font-bold text-lg text-slate-900">{followersCount}</span>
                <span className="text-xs font-medium text-slate-500 uppercase tracking-wide">Followers</span>
              </div>
              <div className="flex items-baseline gap-1.5">
                <span className="font-bold text-lg text-slate-900">{userProfile?.following?.length || 0}</span>
                <span className="text-xs font-medium text-slate-500 uppercase tracking-wide">Following</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs & Posts Grid */}
      <div className="bg-white rounded-3xl border border-slate-200/80 shadow-xs p-4 sm:p-6">
        <div className="flex items-center justify-center gap-8 border-b border-slate-100 mb-6">
          <button
            type="button"
            onClick={() => setActiveTab('posts')}
            className={`flex items-center gap-2 pb-3.5 text-xs font-bold tracking-wider uppercase border-b-2 transition-colors cursor-pointer ${
              activeTab === 'posts'
                ? 'border-pink-600 text-pink-600'
                : 'border-transparent text-slate-400 hover:text-slate-700'
            }`}
          >
            <Grid3X3 size={15} />
            Posts
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('saved')}
            className={`flex items-center gap-2 pb-3.5 text-xs font-bold tracking-wider uppercase border-b-2 transition-colors cursor-pointer ${
              activeTab === 'saved'
                ? 'border-pink-600 text-pink-600'
                : 'border-transparent text-slate-400 hover:text-slate-700'
            }`}
          >
            <Bookmark size={15} />
            Saved
          </button>
        </div>

        {displayedPost && displayedPost.length > 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-4">
            {displayedPost.map((post) => (
              <div
                key={post?._id}
                className="relative group rounded-2xl overflow-hidden bg-slate-100 aspect-square cursor-pointer"
              >
                <img
                  src={post.image}
                  alt="postimage"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
                <div className="absolute inset-0 bg-black/45 opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex items-center justify-center gap-5 text-white font-semibold">
                  <div className="flex items-center gap-1.5">
                    <Heart size={18} className="fill-white" />
                    <span>{post?.likes?.length || 0}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <MessageCircle size={18} className="fill-white" />
                    <span>{post?.comments?.length || 0}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="py-16 text-center flex flex-col items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center">
              <Camera size={22} />
            </div>
            <p className="text-slate-500 text-sm font-medium">
              {activeTab === 'posts' ? 'No posts shared yet.' : 'No saved posts yet.'}
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Profile;
