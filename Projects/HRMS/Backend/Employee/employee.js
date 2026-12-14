import mongoose from "mongoose";

const employeeSchema = new mongoose.Schema({
    employeeId: { type: String, required: true, unique: true, trim: true, uppercase: true },
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true, match: /^[^\s@]+@[^\s@]+\.[^\s@]+$/ },
    phone: { type: String, match: /^[0-9]{10}$/ },
    department: { type: mongoose.Schema.Types.ObjectId, ref: "Department" },
    designation: { type: String, trim: true },
    joiningDate: { type: Date, default: Date.now },
    role: { type: String, enum: ["Admin", "Manager", "Employee"], default: "Employee" },
    status: { type: String, enum: ["Active", "Inactive"], default: "Active" },
    salary: { type: Number, min: 0, default: 0 }
});

export default mongoose.model("Employee", employeeSchema);
