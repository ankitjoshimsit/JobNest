
import cron from "node-cron";
import mongoose from "mongoose";

const MONGODB_URI =
  "mongodb://127.0.0.1:27017/jobportal";

async function deleteExpiredApplications() {
  const now = new Date();

  // Exactly 5 minutes before the current time
  const cutoff = new Date(
    now.getTime() - 1 * 60 * 1000
  );

  const collection = mongoose.connection.collection("jobs");

  const result = await collection.updateMany(
    {
      appliedBy: {
        $elemMatch: {
          status: "Not Shortlisted",
          updatedAt: { $lte: cutoff },
        },
      },
    },
    {
      $pull: {
        appliedBy: {
          status: "Not Shortlisted",
          updatedAt: { $lte: cutoff },
        },
      },
    }
  );

  console.log("CRON executed at:", now);
  console.log("Cutoff time:", cutoff);
  console.log("Jobs modified:", result.modifiedCount);
}

async function startCron() {
  await mongoose.connect(MONGODB_URI);

  console.log("MongoDB connected");

  // Check every minute
  cron.schedule("* * * * *", async () => {
    try {
      await deleteExpiredApplications();
    } catch (error) {
      console.error("CRON ERROR:", error);
    }
  });

  console.log("Application cleanup CRON started");
}

startCron().catch(console.error);
