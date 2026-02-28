import React, { useEffect } from "react";
import axios from "axios";
import { useDispatch, useSelector } from "react-redux";
import serverUrl from "../config/api";

function useUpdateLocation() {
  const dispatch = useDispatch();
  const { userData } = useSelector((state) => state.user);

  useEffect(() => {
    if (!userData) return;

    const updateLocation = async (lat, lon) => {
      try {
        const result = await axios.post(
          `${serverUrl}/api/user/update-location`,
          {
            location: {
              type: "Point",
              coordinates: [lon, lat], // ⚠️ [longitude, latitude]
            },
          },
          { withCredentials: true }
        );
        console.log("✅ Location updated:", result.data);
      } catch (error) {
        console.error("❌ Location update failed:", error.response?.data || error);
      }
    };

    const watcher = navigator.geolocation.watchPosition(
      (pos) => {
        updateLocation(pos.coords.latitude, pos.coords.longitude);
      },
      (err) => {
        console.error("Geolocation error:", err);
      }
    );

    // 🧹 Cleanup on unmount
    return () => navigator.geolocation.clearWatch(watcher);
  }, [userData]);
}

export default useUpdateLocation;
