import mongoose from "mongoose";
import { config } from "dotenv";
import { User } from "../models/userSchema.js";

config({ path: "./config/config.env" });

const departments = [
  "Pediatrics",
  "Orthopedics",
  "Cardiology",
  "Neurology",
  "Oncology",
  "Radiology",
  "Physical Therapy",
  "Dermatology",
  "ENT",
  "General Medicine",
  "General Surgery",
  "Gynecology",
  "Urology",
  "Gastroenterology",
  "Psychiatry",
  "Ophthalmology",
  "Dentistry",
  "Pulmonology",
  "Others",
];

const maleFirstNames = [
  "Aditya", "Rahul", "Sanjay", "Manish", "Rajesh", "Amit", "Deepak", "Nikhil",
  "Suresh", "Vivek", "Anil", "Ravi", "Ajay", "Sameer", "Gaurav", "Harsh", "Yash",
];

const femaleFirstNames = [
  "Neha", "Pooja", "Divya", "Meera", "Ritu", "Swati", "Anjali", "Nisha",
  "Shreya", "Kavita", "Preeti", "Sunita", "Deepika", "Radhika", "Simran",
  "Anita", "Komal",
];

const lastNames = [
  "Bansal", "Chopra", "Gupta", "Joshi", "Khanna", "Menon", "Pillai", "Trivedi",
  "Varma", "Yadav", "Bhatia", "Chauhan", "Desai", "Ghosh", "Jain", "Kulkarni",
  "Naidu", "Oberoi", "Patel", "Qureshi", "Saxena", "Thakur", "Agarwal", "Bose",
  "Bhat", "Chatterjee", "Dutta", "Fernandes", "Gill", "Hegde", "Iyengar",
  "Jha", "Kannan", "Lal",
];

const doctors = [];
let maleIdx = 0;
let femaleIdx = 0;
for (let i = 0; i < 34; i++) {
  const isMale = i % 2 === 0;
  const firstName = isMale ? maleFirstNames[maleIdx++] : femaleFirstNames[femaleIdx++];
  const gender = isMale ? "Male" : "Female";
  const lastName = lastNames[i];
  const doctorDepartment = departments[Math.floor(Math.random() * departments.length)];
  const avatarPool = isMale ? [6, 7, 8, 9, 10] : [1, 2, 3, 4, 5];
  const avatarNum = avatarPool[i % avatarPool.length];
  const year = 1970 + (i % 26);
  const month = String((i % 12) + 1).padStart(2, "0");
  const day = String((i % 27) + 1).padStart(2, "0");
  const phone = `9800001${String(i + 1).padStart(3, "0")}`;
  const nic = `1234567890${String(i + 11).padStart(2, "0")}`;

  doctors.push({
    firstName,
    lastName,
    gender,
    doctorDepartment,
    dob: `${year}-${month}-${day}`,
    phone,
    nic,
    avatar: `doc${avatarNum}.jpg`,
  });
}

const run = async () => {
  await mongoose.connect(process.env.MONGO_URI, {
    dbName: "Hospital_Management_System",
  });

  let created = 0;
  for (const doc of doctors) {
    const email = `dr.${doc.firstName.toLowerCase()}.${doc.lastName.toLowerCase()}@zeecare.com`;
    const existing = await User.findOne({ email });
    if (existing) {
      console.log(`Skipped (already exists): ${email}`);
      continue;
    }
    await User.create({
      firstName: `Dr. ${doc.firstName}`,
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
        public_id: `seed2-${doc.avatar}-${doc.lastName.toLowerCase()}`,
        url: `/${doc.avatar}`,
      },
    });
    created++;
    console.log(
      `Created: Dr. ${doc.firstName} ${doc.lastName} (${doc.gender}) - ${doc.doctorDepartment}`
    );
  }
  console.log(`\nTotal created: ${created}`);

  await mongoose.disconnect();
};

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
