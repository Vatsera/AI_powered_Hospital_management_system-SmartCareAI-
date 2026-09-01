import mongoose from "mongoose";
import { config } from "dotenv";
import { User } from "../models/userSchema.js";

config({ path: "./config/config.env" });

const fixes = [
  { email: "dr.aarav.sharma@zeecare.com", avatar: "doc6.jpg" },
  { email: "dr.rohan.verma@zeecare.com", avatar: "doc8.jpg" },
  { email: "dr.vikram.nair@zeecare.com", avatar: "doc10.jpg" },
  { email: "dr.kavya.reddy@zeecare.com", avatar: "doc1.jpg" },
  { email: "dr.sneha.kapoor@zeecare.com", avatar: "doc3.jpg" },
  { email: "dr.ishita.rao@zeecare.com", avatar: "doc5.jpg" },
];

const run = async () => {
  await mongoose.connect(process.env.MONGO_URI, {
    dbName: "Hospital_Management_System",
  });

  for (const fix of fixes) {
    const result = await User.findOneAndUpdate(
      { email: fix.email },
      {
        docAvatar: {
          public_id: `seed-${fix.avatar}`,
          url: `/${fix.avatar}`,
        },
      },
      { new: true }
    );
    if (result) {
      console.log(
        `Updated: ${result.firstName} ${result.lastName} (${result.gender}) -> ${fix.avatar}`
      );
    } else {
      console.log(`Not found: ${fix.email}`);
    }
  }

  await mongoose.disconnect();
};

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
