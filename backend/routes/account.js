import express from 'express'
import authMiddleware from '../middleware.js'
import { Account } from '../userSchema.js'
import mongoose from 'mongoose'

const router = express.Router();

// Route to get user balance
router.get("/balance", authMiddleware, async (req, res) => {
    try {
        const account = await Account.findOne({ userId: req.userId });

        if (!account) {
            return res.status(404).json({ message: "Account not found" });
        }

        res.json({
            balance: account.balance
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Error fetching balance", error: error.message });
    }
});



// Route to transfer money
router.post("/transfer", authMiddleware, async (req, res) => {
    const session = await mongoose.startSession();
    session.startTransaction();

    try {
        const { amount, to } = req.body;
        if (amount <= 0) {
            return res.status(400).json({ message: "Amount must be greater than zero" });
        }

        const fromAccount = await Account.findOne({ userId: req.userId }).session(session);

        if (!fromAccount || fromAccount.balance < amount) {
            await session.abortTransaction();
            return res.status(400).json({ message: "Insufficient balance" });
        }

        const toAccount = await Account.findOne({ userId: to }).session(session);

        if (!toAccount) {
            await session.abortTransaction();
            return res.status(404).json({ message: "Recipient account not found" });
        }

        // Perform the transfer
        await Account.updateOne({ userId: req.userId }, { $inc: { balance: -amount } }).session(session);
        await Account.updateOne({ userId: to }, { $inc: { balance: amount } }).session(session);

        // Commit the transaction
        await session.commitTransaction();
        res.status(200).json({ message: "Transfer successful" });

    } catch (error) {
        // In case of error, abort the transaction
        await session.abortTransaction();
        console.error(error);
        res.status(500).json({ message: "Error during transfer", error: error.message });
    } finally {
        session.endSession();
    }
});

export default router;