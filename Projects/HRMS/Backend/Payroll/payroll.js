import mongoose from "mongoose";

const payrollSchema = new mongoose.Schema({
    employee: { type: mongoose.Schema.Types.ObjectId, ref: "Employee", required: true },
    month: String,
    basic: Number,
    allowances: Number,
    deductions: Number,
    netPay: Number
});
payrollSchema.index({ employee: 1, month: 1 }, { unique: true });

export default mongoose.model("Payroll", payrollSchema);
