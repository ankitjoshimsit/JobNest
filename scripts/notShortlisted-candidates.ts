
import cron from "node-cron";
import mongoose from "mongoose";

const MONGODB_URI =
  "mongodb://127.0.0.1:27017/jobportal";

async function closeExpiredJobs() {
  const now = new Date();

  console.log("Checking expired jobs at:", now);

  const collection = mongoose.connection.collection("jobs");

  const matchingJobs = await collection.jobs.aggregate([
  {
    $unwind: "$appliedBy"
  },
  {
    $match: {
      "appliedBy.status": "Not Shortlisted"
    }
  },
  {
    $project: {
      title: 1,
      appliedBy: 1
    }
  }
]);
  
//   const j= matchingJobs[0].appliedBy.filter((f)=>f.status==="Not Shortlisted")
//   console.log(j)

  console.log("Matching jobs:", matchingJobs.length);
  console.log("Jobs:", matchingJobs);

  const result = await collection.updateMany(
    {
      status: "active",
      expiresAt: { $lt: now },
    },
    {
      $set: {
        status: "closed",
        updatedAt: now,
      },
    }
  );

  console.log("Matched:", result.matchedCount);
  console.log("Modified:", result.modifiedCount);
}

async function startCron() {
  await mongoose.connect(MONGODB_URI);

  console.log("Connected DB:", mongoose.connection.name);

  // Run immediately once for debugging
  await closeExpiredJobs();

  // Then repeat every minute
  cron.schedule("* * * * *", async () => {
    try {
      console.log("CRON EXECUTED");
      await closeExpiredJobs();
    } catch (error) {
      console.error("CRON ERROR:", error);
    }
  });

  console.log("CRON scheduler started");
}

startCron().catch(console.error);
