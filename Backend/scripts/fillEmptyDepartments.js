import mongoose from "mongoose";
import { config } from "dotenv";
import { User } from "../models/userSchema.js";

config({ path: "./config/config.env" });

const doctors = [
  {
    firstName: "Dr. Rohit",
    lastName: "Bakshi",
    gender: "Male",
    doctorDepartment: "General Medicine",
    dob: "1978-05-14",
    phone: "9800002001",
    nic: "123456789051",
    avatar: "doctor-male-23.jpg",
  },
  {
    firstName: "Dr. Farah",
    lastName: "Siddiqui",
    gender: "Female",
    doctorDepartment: "Pulmonology",
    dob: "1984-09-22",
    phone: "9800002002",
    nic: "123456789052",
    avatar: "doctor-female-23.jpg",
  },
];

const run = async () => {
  await mongoose.connect(process.env.MONGO_URI, {
    dbName: "Hospital_Management_System",
  });

  for (const doc of doctors) {
    const email = `dr.${doc.firstName.replace("Dr. ", "").toLowerCase()}.${doc.lastName.toLowerCase()}@zeecare.com`;
    const existing = await User.findOne({ email });
    if (existing) {
      console.log(`Skipped (already exists): ${email}`);
      continue;
    }
    await User.create({
      firstName: doc.firstName,
      lastName: doc.lastName,
      email,
      phone: doc.phone,
      nic: doc.nic,
      dob: doc.dob,
      gender: doc.gender,
      password: "Doctor@123",
      role: "Doctor",
      doctorDepartment: doc.doctorDepartment,
      experience: Math.floor(Math.random() * 20) + 3,
      docAvatar: {
        public_id: `coat-doctor-photos/${doc.avatar}`,
        url: `/doctor-photos/${doc.avatar}`,
      },
    });
    console.log(`Created: ${doc.firstName} ${doc.lastName} - ${doc.doctorDepartment}`);
  }

  await mongoose.disconnect();
};

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
