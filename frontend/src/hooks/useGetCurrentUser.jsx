import axios from "axios";
import { useDispatch } from "react-redux";
import { useEffect } from "react";
import serverUrl from "../config/api";
import { setUserData } from "../redux/userSlice";


function useGetCurrentUser() {
  const dispatch = useDispatch()


 useEffect(() => {
  console.log("🔥 Hook Running");
  console.log("SERVER URL:", serverUrl);   // 👈 YEH YAHAN LIKHNA HAI

  const fetchUser = async () => {
    try {
      const res = await axios.get(
        `${serverUrl}/api/user/current`,
        { withCredentials: true }
      );

      console.log("✅ CURRENT USER:", res.data);
      dispatch(setUserData(res.data));
    } catch (err) {
      console.log("❌ ERROR:", err.response?.data || err.message);
    }
  };

  fetchUser();
}, []);
}

export default useGetCurrentUser;
