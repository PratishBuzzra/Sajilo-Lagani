import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    role: {
      type: String,
      enum: ["startup", "investor"],
      required: true,
    },

    // Common fields
    firstName: { type: String, required: true },
    lastName: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    phoneNumber: { type: String, required: true },
    password: { type: String, required: true },

    // Startup-specific fields
    startup: {
      companyName: String,
      industry: String,
      fundingStage: String,
      companyDescription: String,
      website: String,
      foundedYear: Number,
      teamSize: Number,
      location: String,
      businessLogo: String,
      targetFund: Number,
      pan: String,
      evaluation: Number,
      taxclearance: String,
      bankstatement: String,
      auditreport: String,
    },

    // Investor-specific fields
    investor: {
      investorType: String,
      investmentRange: String,
      preferredSectors: [String],
      investmentExperience: String,
      profilePicture: String,

      // Additional stats
      investmentsMade: Number,
      startupsMentored: Number,
      totalInvested: Number,
      portfolioValue: Number,
      activeInvestments: {
        count: Number,
        sectors: [String],
      },
      exits: Number,
      topHoldings: [
        {
          startupName: String,
          amount: Number,
          growth: String,
        },
      ],
      sectorAllocation: {
        Tech: Number,
        Healthcare: Number,
        CleanEnergy: Number,
        Other: Number,
      },
    },
  },
  {
    timestamps: true,
  }
);

export const User = mongoose.model("User", userSchema);
