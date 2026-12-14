import mongoose from "mongoose";

const leaveSchema = new mongoose.Schema({
    employee: { type: mongoose.Schema.Types.ObjectId, ref: "Employee", required: true },
    type: { type: String, enum: ["Casual", "Sick", "Earned"], required: true },
    start: String,
    end: String,
    days: Number,
    reason: { type: String, trim: true, required: true },
    status: { type: String, enum: ["Pending", "Approved", "Rejected"], default: "Pending" }
});

export default mongoose.model("Leave", leaveSchema);
