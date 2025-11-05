import mongoose from 'mongoose';
import { z } from 'zod';


// Zod schema for validation
const userValidationSchema = z.object({
  username: z.string().min(3, "Username should have at least 3 characters").max(20, "Username cannot exceed 20 characters").regex(/^[a-zA-Z0-9_]+$/, "Username must only contain letters, numbers, or underscores"),
  password: z.string().min(8, "Password should be at least 8 characters long").max(128, "Password cannot exceed 128 characters").regex(/[A-Z]/, "Password must contain at least one uppercase letter").regex(/[a-z]/, "Password must contain at least one lowercase letter").regex(/[0-9]/, "Password must contain at least one number"),
  lastName: z.string().min(1, "Last name is required").max(50, "Last name cannot exceed 50 characters"),
  firstName: z.string().min(1, "First name is required").max(50, "First name cannot exceed 50 characters"),
});


// Mongoose user schema
const userSchema = new mongoose.Schema({
  username: {
    type: String,
    required: true,
    unique: true,
  },
  password: {
    type: String,
    required: true,
  },
  lastName: {
    type: String,
    required: true,
  },
  firstName: {
    type: String,
    required: true,
  },
}, { timestamps: true });


// Pre-save hook to validate using Zod before saving the document
userSchema.pre('save', async function(next) {
  try {
    // Validate with Zod
    const user = this.toObject();
    userValidationSchema.parse(user);

    next(); // Continue saving the document
  } catch (error) {
    next(new Error(error.errors.map(e => e.message).join(', '))); // Pass validation errors to Mongoose
  }
});


// Create the User model
const User = mongoose.model('User', userSchema);






// Mongoose account schema
const accountSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User',
    required: true
  },
  balance: {
    type: Number,
    required: true,
  }
});


const Account = mongoose.model('Account', accountSchema);

export { User, Account };