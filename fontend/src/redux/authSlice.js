import { createSlice } from "@reduxjs/toolkit";

const authSlice = createSlice({
    name: "auth",
    initialState: {
        user: null,
        suggestedUsers: [],
        userProfile: null,
        selectedUser: null,
    },
    reducers: {
        setAuthUser: (state, action) => {
            state.user = action.payload;
        },
        setSuggestedUsers: (state, action) => {
            state.suggestedUsers = action.payload;
        },
        userProfile: (state, action) => {  
            state.userProfile = action.payload;
        },
        setSelectedUser: (state, action) => {
            state.selectedUser = action.payload;
        },
        toggleFollow: (state, action) => {
            if (state.userProfile) {
                const isFollowing = state.userProfile.followers.includes(action.payload);
                if (isFollowing) {
                    state.userProfile.followers = state.userProfile.followers.filter(id => id !== action.payload);
                } else {
                    state.userProfile.followers.push(action.payload);
                }
            }
        },
        logout: (state) => {
            state.user = null;
            state.suggestedUsers = [];
            state.userProfile = null;
            state.selectedUser = null;
        },
    },
});

export const { setAuthUser, setSuggestedUsers, userProfile, setSelectedUser, toggleFollow, logout } = authSlice.actions;
export default authSlice.reducer;
