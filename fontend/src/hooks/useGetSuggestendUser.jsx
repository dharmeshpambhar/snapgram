import { useState, useEffect } from "react";
import { useDispatch } from "react-redux";
import { setSuggestedUsers } from "@/redux/authSlice";
import axios from "axios";

const useGetSuggestedUsers = () => {
    const dispatch = useDispatch();
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchSuggestedUsers = async () => {
            try {
                const res = await axios.get('http://localhost:8000/api/v1/user/suggested', { withCredentials: true });
                if (res.data.success) { 
                    dispatch(setSuggestedUsers(res.data.users));
                }
            } catch (error) {
                console.error("Error fetching suggested users:", error);
                setError(error);
            } finally {
                setLoading(false);
            }
        };
        fetchSuggestedUsers();
    }, [dispatch]);

    return { loading, error }; // Expose state to the component using the hook
};

export default useGetSuggestedUsers;
