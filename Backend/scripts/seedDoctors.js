import mongoose from "mongoose";
import { config } from "dotenv";
import { User } from "../models/userSchema.js";

config({ path: "./config/config.env" });

const doctors = [
  {
    firstName: "Aarav",
    lastName: "Sharma",
    gender: "Male",
    doctorDepartment: "Cardiology",
    dob: "1982-04-12",
    phone: "9800000001",
    nic: "123456789001",
    avatar: "doc1.jpg",
  },
  {
    firstName: "Priya",
    lastName: "Mehta",
    gender: "Female",
    doctorDepartment: "Pediatrics",
    dob: "1985-09-23",
    phone: "9800000002",
    nic: "123456789002",
    avatar: "doc2.jpg",
  },
  {
    firstName: "Rohan",
    lastName: "Verma",
    gender: "Male",
    doctorDepartment: "Orthopedics",
    dob: "1979-01-05",
    phone: "9800000003",
    nic: "123456789003",
    avatar: "doc3.jpg",
  },
  {
    firstName: "Ananya",
    lastName: "Iyer",
    gender: "Female",
    doctorDepartment: "Neurology",
    dob: "1988-11-30",
    phone: "9800000004",
    nic: "123456789004",
    avatar: "doc4.jpg",
  },
  {
    firstName: "Vikram",
    lastName: "Nair",
    gender: "Male",
    doctorDepartment: "Oncology",
    dob: "1975-06-18",
    phone: "9800000005",
    nic: "123456789005",
    avatar: "doc5.jpg",
  },
  {
    firstName: "Kavya",
    lastName: "Reddy",
    gender: "Female",
    doctorDepartment: "Radiology",
    dob: "1990-03-14",
    phone: "9800000006",
    nic: "123456789006",
    avatar: "doc6.jpg",
  },
  {
    firstName: "Arjun",
    lastName: "Malhotra",
    gender: "Male",
    doctorDepartment: "Dermatology",
    dob: "1983-08-08",
    phone: "9800000007",
    nic: "123456789007",
    avatar: "doc7.jpg",
  },
  {
    firstName: "Sneha",
    lastName: "Kapoor",
    gender: "Female",
    doctorDepartment: "ENT",
    dob: "1987-12-02",
    phone: "9800000008",
    nic: "123456789008",
    avatar: "doc8.jpg",
  },
  {
    firstName: "Karan",
    lastName: "Singh",
    gender: "Male",
    doctorDepartment: "Physical Therapy",
    dob: "1980-02-27",
    phone: "9800000009",
    nic: "123456789009",
    avatar: "doc9.jpg",
  },
  {
    firstName: "Ishita",
    lastName: "Rao",
    gender: "Female",
    doctorDepartment: "Cardiology",
    dob: "1991-07-19",
    phone: "9800000010",
    nic: "123456789010",
    avatar: "doc10.jpg",
  },
];

const run = async () => {
  await mongoose.connect(process.env.MONGO_URI, {
    dbName: "Hospital_Management_System",
  });

  for (const doc of doctors) {
    const email = `dr.${doc.firstName.toLowerCase()}.${doc.lastName.toLowerCase()}@zeecare.com`;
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
      docAvatar: {
        public_id: `seed-${doc.avatar}`,
        url: `/${doc.avatar}`,
      },
    });
    console.log(
      `Created: Dr. ${doc.firstName} ${doc.lastName} (${doc.gender}) - ${doc.doctorDepartment}`
    );
  }

  await mongoose.disconnect();
};

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
