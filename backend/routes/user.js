import express from 'express';
import { z } from 'zod';
import { User, Account } from '../userSchema.js';
import jwt from 'jsonwebtoken';
import dotenv from 'dotenv';

import authMiddleware from '../middleware.js';

dotenv.config();

const router = express.Router();

const JWT_SECRET = process.env.JWT_SECRET;

// --- Zod schemas for input validation ---
const signupBody = z.object({
  username: z.string().min(3).max(50).email("Invalid email format"), // added email validation here
  firstName: z.string().min(1),
  lastName: z.string().min(1),
  password: z.string().min(8),
  balance: z.number().optional(),
});

const signinBody = z.object({
  username: z.string().min(3).max(50).email("Invalid email format"),
  password: z.string().min(8),
});

const updateBody = z.object({
  password: z.string().min(8).optional(),
  firstName: z.string().optional(),
  lastName: z.string().optional(),
});

// --- Signup Route ---
router.post("/signup", async (req, res) => {
  const parseResult = signupBody.safeParse(req.body);
  if (!parseResult.success) {
    return res.status(400).json({
      message: "Invalid input data",
      errors: parseResult.error.errors,
    });
  }

  const { username, firstName, lastName, password, balance } = req.body;
  const accountBalance = balance !== undefined ? balance : 1 + Math.random() * 15000;

  try {
    // Check if username exists
    const existingUser = await User.findOne({ username });
    if (existingUser) {
      return res.status(409).json({ message: "Email already taken" });
    }

    // Create user
    const user = new User({
      username,
      password,
      firstname: firstName,  // your schema uses firstname, lastname
      lastname: lastName,
    });
    await user.save();

    // Create account with balance
    const account = new Account({
      userId: user._id,
      balance: accountBalance,
    });
    await account.save();

    // Generate JWT token
    const token = jwt.sign({ userId: user._id }, JWT_SECRET, { expiresIn: '3h' });

    return res.status(201).json({
      message: "User created successfully",
      token,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Error creating user",
      error: error.message,
    });
  }
});

// --- Signin Route ---
router.post("/signin", async (req, res) => {
  const parseResult = signinBody.safeParse(req.body);
  if (!parseResult.success) {
    return res.status(400).json({
      message: "Invalid input data",
      errors: parseResult.error.errors,
    });
  }

  const { username, password } = req.body;

  try {
    const user = await User.findOne({ username });
    if (user && user.password === password) {
      const token = jwt.sign({ userId: user._id }, JWT_SECRET, { expiresIn: '1h' });
      return res.status(200).json({
        message: "Login successful",
        token,
      });
    }
    return res.status(400).json({ message: "Invalid username or password" });
  } catch (error) {
    return res.status(500).json({
      message: "Error while logging in",
      error: error.message,
    });
  }
});

// --- Update User Route ---
router.put("/", authMiddleware, async (req, res) => {
  const parseResult = updateBody.safeParse(req.body);
  if (!parseResult.success) {
    return res.status(400).json({
      message: "Invalid input data",
      errors: parseResult.error.errors,
    });
  }

  try {
    const updateData = {};
    if (req.body.password) updateData.password = req.body.password;
    if (req.body.firstName) updateData.firstname = req.body.firstName; // map to schema field
    if (req.body.lastName) updateData.lastname = req.body.lastName;

    const result = await User.updateOne({ _id: req.userId }, { $set: updateData });

    if (result.nModified === 0) {
      return res.status(404).json({
        message: "User not found or no changes made",
      });
    }

    return res.json({ message: "Updated successfully" });
  } catch (err) {
    return res.status(500).json({
      message: "Error while updating information",
      error: err.message,
    });
  }
});

// --- Get all users with optional filter ---
router.get("/bulk", async (req, res) => {
  try {
    const filter = req.query.filter || "";

    const users = await User.find({
      $or: [
        { firstname: { $regex: filter, $options: "i" } },
        { lastname: { $regex: filter, $options: "i" } },
      ],
    });

    const userData = users.map(user => ({
      username: user.username,
      firstName: user.firstname,
      lastName: user.lastname,
      _id: user._id,
    }));

    return res.json({ users: userData });
  } catch (err) {
    return res.status(500).json({
      message: "Error fetching users",
      error: err.message,
    });
  }
});

export default router;