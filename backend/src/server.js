import dotenv from "dotenv";
dotenv.config();

import app from "./app.js";
import connectDB from "./config/db.js";
import { startQuoteExpiryJob } from "./jobs/quoteExpiry.job.js";
import { getEmailConfigStatus } from "./utils/email.js";

const PORT = Number(process.env.PORT) || 3000;

connectDB();
startQuoteExpiryJob();

app.listen(PORT, "0.0.0.0", () => {
  console.log(`Server running on http://0.0.0.0:${PORT}`);
  console.log("Email config:", getEmailConfigStatus());
});
