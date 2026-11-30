import mongoose from "mongoose";
import dotenv from "dotenv";
import readline from "readline";
import User from "./src/models/user.model.js";

dotenv.config();

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

const ask = (question) =>
  new Promise((resolve) => rl.question(question, resolve));

const makeAdmin = async () => {
  try {
    const email = (await ask("Enter your registered Campusell email: "))
      .trim()
      .toLowerCase();

    if (!email) {
      console.log("Email cannot be empty.");
      return;
    }

    await mongoose.connect(process.env.MONGODB_URI);
    console.log("Connected to MongoDB.");

    const user = await User.findOne({ email });

    if (!user) {
      console.log("No account found with that email.");
      return;
    }

    console.log(`Account found: ${user.email}`);
    console.log(`Current role: ${user.role}`);

    if (user.role === "admin") {
      console.log("This account is already an admin.");
      return;
    }

    const confirmation = await ask(
      "Promote this account to admin? Type YES to confirm: "
    );

    if (confirmation.trim() !== "YES") {
      console.log("Operation cancelled.");
      return;
    }

    user.role = "admin";
    await user.save();

    console.log("Success! Account promoted to admin.");
    console.log(`Email: ${user.email}`);
    console.log(`New role: ${user.role}`);

  } catch (error) {
    console.error("Error:", error.message);
  } finally {
    await mongoose.disconnect();
    rl.close();
  }
};

makeAdmin();