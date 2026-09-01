import mongoose from "mongoose";
import { config } from "dotenv";
import { User } from "../models/userSchema.js";

config({ path: "./config/config.env" });

const run = async () => {
  await mongoose.connect(process.env.MONGO_URI, {
    dbName: "Hospital_Management_System",
  });

  const doctors = await User.find({ role: "Doctor" });
  let updated = 0;
  for (const doctor of doctors) {
    if (doctor.experience === undefined || doctor.experience === null) {
      const experience = Math.floor(Math.random() * 24) + 1; // 1-24 years
      await User.updateOne({ _id: doctor._id }, { experience });
      console.log(`${doctor.firstName} ${doctor.lastName} -> ${experience} yrs`);
      updated++;
    }
  }
  console.log(`\nUpdated ${updated} doctor(s).`);

  await mongoose.disconnect();
};

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
