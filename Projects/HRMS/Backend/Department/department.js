import mongoose from "mongoose";

const departmentSchema = new mongoose.Schema({
    name: { type: String, trim: true, required: true, unique: true },
    description: String,
    manager: { type: mongoose.Schema.Types.ObjectId, ref: "Employee" }
});

export default mongoose.model("Department", departmentSchema);
