import { User } from "../model/user.js";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import cloudinary from "cloudinary";
// import multer from "multer";
import { v4 as uuidv4 } from "uuid";

// Configure Cloudinary
// cloudinary.v2.config({
//   cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
//   api_key: process.env.CLOUDINARY_API_KEY,
//   api_secret: process.env.CLOUDINARY_API_SECRET,
// });

// // Configure Multer for file uploads
// const storage = multer.memoryStorage();
// const upload = multer({
//   storage,
//   limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit per file
// }).fields([{ name: "investor.profilePicture", maxCount: 1 }]);

export const register = // Multer middleware to handle file uploads
  async (req, res) => {
    const {
      firstName,
      lastName,
      email,
      password,
      phoneNumber,
      role,
      // Startup fields
      companyName,
      industry,
      fundingStage,
      companyDescription,
      website,
      foundedYear,
      teamSize,
      location,
      targetFund,
      // Investor fields
      investor,
    } = req.body;

    // Debug logs
    console.log("req.body:", req.body);
    console.log("req.files:", req.files);

    try {
      // Check for duplicate
      const existingUser = await User.findOne({ email });
      if (existingUser) {
        return res.status(400).json({ message: "User already exists." });
      }
      const files = req.files;

      const hashedPassword = await bcrypt.hash(password, 10);

      const userData = {
        firstName,
        lastName,
        email,
        password: hashedPassword, // Handled by schema middleware
        phoneNumber,
        role,
      };

      if (role === "startup") {
        userData.startup = {
          companyName,
          industry,
          fundingStage,
          companyDescription,
          website,
          foundedYear: foundedYear ? Number(foundedYear) : undefined,
          teamSize: teamSize ? Number(teamSize) : undefined,
          location,
          targetFund: targetFund ? Number(targetFund) : undefined,
        };

        if (files.pan) {
          const result = await cloudinary.v2.uploader.upload(
            files.pan.tempFilePath
          );
          userData.startup.pan = result.secure_url;
        }
        if (files.businessLogo) {
          const result = await cloudinary.v2.uploader.upload(
            files.businessLogo.tempFilePath
          );
          userData.startup.businessLogo = result.secure_url;
        }

        // Upload taxclearance
        if (files.taxclearance) {
          const result = await cloudinary.v2.uploader.upload(
            files.taxclearance.tempFilePath
          );
          userData.startup.taxclearance = result.secure_url;
        }

        // Upload bankstatement
        if (files.bankstatement) {
          const result = await cloudinary.v2.uploader.upload(
            files.bankstatement.tempFilePath
          );
          userData.startup.bankstatement = result.secure_url;
        }

        // Upload auditreport
        if (files.auditreport) {
          const result = await cloudinary.v2.uploader.upload(
            files.auditreport.tempFilePath
          );
          userData.startup.auditreport = result.secure_url;
        }
      } else if (role === "investor") {
        userData.investor = investor;

        // Handle profilePicture upload
      }

      const newUser = new User(userData);
      await newUser.save();

      res.status(201).json({ message: `${role} registered successfully.` });
    } catch (error) {
      console.error("Registration error:", error);
      if (error.name === "ValidationError") {
        return res.status(400).json({ message: error.message });
      }
      res.status(500).json({
        message: "Internal server error.",
        error: error.message,
      });
    }
  };

export const login = async (req, res) => {
  const { email, password } = req.body;

  try {
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ message: "User not found." });
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      return res.status(400).json({ message: "Invalid password." });
    }

    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, {
      expiresIn: "1h",
    });

    res.status(200).json({
      message: "Login successful.",
      user: {
        id: user._id,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        role: user.role,
      },
      token,
    });
  } catch (error) {
    console.error("Login error:", error);
    res.status(500).json({ message: "Internal server error." });
  }
};
