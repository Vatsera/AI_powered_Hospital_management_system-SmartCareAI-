import mongoose from "mongoose";
import { config } from "dotenv";
import { User } from "../models/userSchema.js";

config({ path: "./config/config.env" });

const run = async () => {
  await mongoose.connect(process.env.MONGO_URI, {
    dbName: "Hospital_Management_System",
  });

  const doctors = await User.find({ role: "Doctor" });
  const seeded = doctors.filter(
    (d) => d.docAvatar && d.docAvatar.public_id && d.docAvatar.public_id.startsWith("unique-")
  );

  let maleCount = 0;
  let femaleCount = 0;
  let updated = 0;

  for (const doctor of seeded) {
    let fileName;
    if (doctor.gender === "Male") {
      maleCount++;
      fileName = `doctor-photos/doctor-male-${maleCount}.jpg`;
    } else {
      femaleCount++;
      fileName = `doctor-photos/doctor-female-${femaleCount}.jpg`;
    }
    await User.updateOne(
      { _id: doctor._id },
      {
        docAvatar: {
          public_id: `coat-${fileName}`,
          url: `/${fileName}`,
        },
      }
    );
    console.log(`${doctor.firstName} ${doctor.lastName} (${doctor.gender}) -> ${fileName}`);
    updated++;
  }

  console.log(`\nUpdated ${updated} doctor(s). Male photos used: ${maleCount}, Female photos used: ${femaleCount}`);

  await mongoose.disconnect();
};

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
