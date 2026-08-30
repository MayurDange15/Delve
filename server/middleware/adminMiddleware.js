import User from "../models/User.js";

export const requireAdmin = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user || user.role !== "admin") {
      return res.status(403).json({ success: false, message: "Forbidden: Admin access required" });
    }
    req.adminUser = user;
    next();
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};
