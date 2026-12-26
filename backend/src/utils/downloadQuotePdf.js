import jwt from "jsonwebtoken";
// STRIPPED: puppeteer is not supported in this runtime environment
// import puppeteer from "puppeteer";
import "dotenv/config";

export const downloadQuotePdf = async (req, res) => {
  return res.status(501).json({
    message: "Browser-based PDF generation (Puppeteer) is disabled in this environment",
  });
};
