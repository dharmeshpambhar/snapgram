import { createSlice } from "@reduxjs/toolkit";

const initialState = {
    likeNotification: JSON.parse(localStorage.getItem("notifications")) || [],
};

const rtnSlice = createSlice({
    name: "realTimeNotification",
    initialState,
    reducers: {
        addNotification: (state, action) => {
            state.likeNotification.push(action.payload);
            localStorage.setItem("notifications", JSON.stringify(state.likeNotification)); // ✅ Save to localStorage
        },
        clearNotifications: (state) => {
            state.likeNotification = []; // ✅ Clear notifications
            localStorage.removeItem("notifications"); // ✅ Clear from localStorage
        }
    }
});

export const { addNotification, clearNotifications } = rtnSlice.actions;
export default rtnSlice.reducer;
