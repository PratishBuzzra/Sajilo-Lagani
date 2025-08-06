import { User } from "../model/user.js";

export const getstartup = async (req, res) => {
  try {
    const startups = await User.find({ role: "startup" }).select("-password");
    return res.status(202).json(startups);
  } catch (error) {
    return res.status(404).json({ error: error.message });
  }
};

export const getuserById = async (req, res) => {
  try {
    const id = req.params.id;
    const startup = await User.findById(id);
    return res.status(202).json(startup);
  } catch (error) {
    return res.status(404).json({ error: error.message });
  }
};
