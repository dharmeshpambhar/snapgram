
import { userProfile } from "@/redux/authSlice";
import axios from "axios";
import { useEffect, useState } from "react";
import { useDispatch } from "react-redux";

export const useGetProfile = (userId) => { // Use named export
    const dispatch = useDispatch();
   
    
    useEffect(() => {
        const fetchUserProfile = async () => {
            try {
                const res = await axios.get(`http://localhost:8000/api/v1/user/${userId}/profile`, { withCredentials: true });
                if (res.data.success) { 
                    dispatch(userProfile(res.data.user));
                }
            } catch (error) {
                console.log("Error fetching profile:", error);
            }
        };
        fetchUserProfile();
    }, [userId]); // Added dispatch as dependency
};
