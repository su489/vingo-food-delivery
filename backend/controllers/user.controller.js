import User from "../models/user.model.js";

export const getCurrentUser = async (req, res) => {
    try {
        const userId = req.userId
        if (!userId) {
            return res.status(400).json({ message: "userId is not Found" })
        }
        const user = await User.findById(userId)
        if (!user) {
            return res.status(400).json({ message: "user is not Found" })
        }
        return res.status(200).json(user)
    } catch (error) {
        return res.status(500).json({ message: `get current user error ${error}` })
    }
}



export const updateUserLocation = async (req, res) => {
  try {
    const { location } = req.body; // 👈 frontend se aayega { location: {...} }

    if (!location || !Array.isArray(location.coordinates)) {
      return res.status(400).json({ message: "Invalid location format" });
    }

    const user = await User.findByIdAndUpdate(
      req.userId,
      { location },
      { new: true }
    );

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    return res.status(200).json({ message: "Location updated successfully" });
  } catch (error) {
    console.error("❌ Location update error:", error);
    return res
      .status(500)
      .json({ message: `get current user error ${error.message}` });
  }
};





