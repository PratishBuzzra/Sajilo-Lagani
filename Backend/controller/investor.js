import { User } from "../model/user.js";

export const getinvestor = async (req, res) => {
  try {
    const investor = await User.find({ role: "investor" }).select("-password");
    return res.status(202).json(investor);
  } catch (error) {
    return res.status(404).json(investor);
  }
};

export const getInvestorDashboard = async (req, res) => {
  try {
    const userId = req.params.id; // Assuming user ID is extracted from JWT in auth middleware

    // Fetch investor data
    const user = await User.findById(userId);
    if (!user || user.role !== "investor") {
      return res.status(404).json({ message: "Investor not found." });
    }

    // Base dashboard data from schema
    const dashboardData = {
      totalInvested: user.investor.totalInvested || 0,
      portfolioValue: user.investor.portfolioValue || 0,
      activeInvestments: {
        count: user.investor.activeInvestments?.count || 0,
        sectorsCount: user.investor.activeInvestments?.sectors?.length || 0,
      },
      exits: user.investor.exits || 0,
      topHoldings: user.investor.topHoldings || [],
      sectorAllocation: user.investor.sectorAllocation || {},
    };

    // Simulate percentage changes (e.g., +5% for totalInvested, +8% for portfolioValue)
    const lastMonthTotalInvested = dashboardData.totalInvested / 1.05; // Reverse 5% increase
    const lastMonthPortfolioValue = dashboardData.portfolioValue / 1.08; // Reverse 8% increase
    dashboardData.totalInvestedChange = {
      percentage: "+5%",
      fromLastMonth: lastMonthTotalInvested,
    };
    dashboardData.portfolioValueChange = {
      percentage: "+8%",
      fromLastMonth: lastMonthPortfolioValue,
    };

    // Determine current quarter (Q2 2025, since June 15, 2025)
    const currentDate = new Date("2025-06-15T09:11:00+0545");
    const quarter = Math.floor((currentDate.getMonth() + 3) / 3); // June is Q2
    dashboardData.exitsPeriod = `This quarter (Q${quarter} ${currentDate.getFullYear()})`;

    // Sort topHoldings by amount and limit to top 3 (or all if fewer)
    dashboardData.topHoldings = dashboardData.topHoldings
      .sort((a, b) => (b.amount || 0) - (a.amount || 0))
      .slice(0, 3)
      .map((holding) => ({
        ...holding,
        growth: holding.growth || "+0%", // Default growth if not provided
      }));

    // Calculate sector allocation totals (sum of all values)
    const totalAllocation = Object.values(
      dashboardData.sectorAllocation
    ).reduce((sum, value) => sum + (value || 0), 0);
    dashboardData.sectorAllocation = Object.entries(
      dashboardData.sectorAllocation
    ).reduce((acc, [key, value]) => {
      if (value) {
        acc[key] = {
          amount: value,
          percentage: totalAllocation
            ? Math.round((value / totalAllocation) * 100)
            : 0,
        };
      }
      return acc;
    }, {});

    res.status(200).json({
      message: "Investor dashboard data retrieved successfully.",
      data: dashboardData,
    });
  } catch (error) {
    console.error("Dashboard error:", error);
    res.status(500).json({
      message: "Internal server error.",
      error: error.message,
    });
  }
};
