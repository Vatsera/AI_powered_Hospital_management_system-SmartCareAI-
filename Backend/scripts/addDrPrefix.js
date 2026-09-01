import mongoose from "mongoose";
import { config } from "dotenv";
import { User } from "../models/userSchema.js";

config({ path: "./config/config.env" });

const run = async () => {
  await mongoose.connect(process.env.MONGO_URI, {
    dbName: "Hospital_Management_System",
  });

  const doctors = await User.find({ role: "Doctor" });
  for (const doctor of doctors) {
    if (!doctor.firstName.startsWith("Dr.")) {
      const newName = `Dr. ${doctor.firstName}`;
      await User.updateOne({ _id: doctor._id }, { firstName: newName });
      console.log(`Renamed: ${doctor.firstName} -> ${newName}`);
    } else {
      console.log(`Already prefixed: ${doctor.firstName}`);
    }
  }

  await mongoose.disconnect();
};

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
