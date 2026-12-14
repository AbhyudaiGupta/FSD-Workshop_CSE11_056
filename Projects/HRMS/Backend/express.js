import "dotenv/config";
import express from "express";
import connectDB from "./db.js";
import Employee from "./Employee/employee.js";
import Department from "./Department/department.js";
import Attendance from "./Attendance/attendance.js";
import Leave from "./Leave/leave.js";
import Payroll from "./Payroll/payroll.js";

const app = express();
// Restrict the class demo to this computer.
app.use((req, res, next) => {
    if (!["localhost", "127.0.0.1"].includes(req.hostname)) return res.sendStatus(403);
    if (req.headers.origin && !/^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(req.headers.origin)) return res.sendStatus(403);
    next();
});
app.use(express.json());
app.use(express.static("../Frontend/dist"));

// 1. Employee
app.get("/api/employees", async (req, res) => {
    const employees = await Employee.find().select("-password").sort({name: 1});
    res.json(employees);
});

async function employeeDetails(body) {
    const { employeeId, name, email, phone, department, designation, joiningDate, role, salary, status } = body;
    if (typeof department !== "string" || !department || !await Department.findById(department)) throw new Error("Choose a valid department.");
    const fields = [employeeId, name, email, role, status, phone, designation];
    if (fields.some(field => typeof field !== "string" || !field.trim())) {
        throw new Error("Fill all employee details.");
    }
    if (!validDate(joiningDate)) throw new Error("Invalid joining date.");
    if (!/^\d+(\.\d{1,2})?$/.test(String(salary)) || !Number.isFinite(Number(salary))) {
        throw new Error("Enter a valid monthly salary.");
    }
    return { employeeId, name, email, phone, department, designation, joiningDate, role, salary, status };
}

app.post("/api/employees", async (req, res) => {
    const details = await employeeDetails(req.body);
    await Employee.create(details);
    res.status(201).json({message: "Employee added."});
});

app.put("/api/employees/:id", async (req, res) => {
    const person = await Employee.findById(req.params.id);
    if (!person) return res.status(404).json({message: "Employee not found."});
    const details = await employeeDetails(req.body);
    if ((details.role !== "Manager" || details.status !== "Active") && await Department.exists({manager: person.id})) {
        throw new Error("Reassign the department manager first.");
    }
    person.set(details);
    await person.save();
    res.json({message: "Profile updated."});
});

app.delete("/api/employees/:id", async (req, res) => {
    const id = req.params.id;
    if (await Department.exists({manager: id})) {
        throw new Error("Cannot delete an assigned manager.");
    }
    if (await Attendance.exists({employee:id}) || await Leave.exists({employee:id}) || await Payroll.exists({employee:id})) {
        throw new Error("This person has history. Set status to Inactive to keep their records.");
    }
    const person = await Employee.findByIdAndDelete(id);
    if (!person) return res.status(404).json({message: "Employee not found."});
    res.json({message: "Employee deleted."});
});

// 2. Department
app.get("/api/departments", async (req, res) => {
    res.json(await Department.find().populate("manager", "name").sort({name: 1}));
});

async function saveDepartment(req, res) {
    const { name, description, manager } = req.body;
    if (manager && !await Employee.exists({_id: String(manager), role: "Manager", status: "Active"})) {
        throw new Error("Select an active manager.");
    }
    const dept = req.params.id ? await Department.findById(req.params.id) : new Department();
    if (!dept) return res.status(404).json({message: "Department not found."});
    dept.name = name;
    dept.description = description;
    dept.manager = manager || null;
    await dept.save();
    res.json({message: "Department saved."});
}

app.post("/api/departments", saveDepartment);
app.put("/api/departments/:id", saveDepartment);

// 3. Attendance
async function activeEmployee(id) {
    if (typeof id !== "string" || !await Employee.exists({_id: id, status: "Active"})) {
        throw new Error("Select an active employee.");
    }
    return id;
}

function today() {
    return new Date().toLocaleDateString("en-CA", {timeZone: "Asia/Kolkata"});
}

app.post("/api/attendance/checkin", async (req, res) => {
    await Attendance.create({employee: await activeEmployee(req.body?.employee), date: today(), checkIn: new Date()});
    res.status(201).json({message: "Checked in."});
});

app.post("/api/attendance/checkout", async (req, res) => {
    const record = await Attendance.findOne({employee: await activeEmployee(req.body?.employee), date: today(), checkOut: null});
    if (!record) throw new Error("No open check-in for today.");
    record.checkOut = new Date();
    record.hours = (record.checkOut - record.checkIn) / 3600000;
    await record.save();
    res.json({message: "Checked out."});
});

app.get("/api/attendance", async (req, res) => {
    const records = await Attendance.find({}).populate("employee", "name employeeId").sort({date: -1});
    res.json({today: today(), records});
});

// 4. Leave
app.get("/api/leaves", async (req, res) => {
    res.json(await Leave.find({}).populate("employee", "name employeeId").sort({_id: -1}));
});

function validDate(value) {
    return typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value)
        && !isNaN(Date.parse(value)) && new Date(value).toISOString().slice(0,10) === value;
}

app.post("/api/leaves", async (req, res) => {
    const {type, start, end, reason} = req.body;
    if (!validDate(start) || !validDate(end) || end < start || start.slice(0,4) !== end.slice(0,4)) {
        throw new Error("Choose a valid date range within one year.");
    }
    const employee = await activeEmployee(req.body?.employee);
    const days = (new Date(end) - new Date(start)) / 86400000 + 1;
    const existing = await Leave.find({employee, status: {$ne: "Rejected"}});
    if (existing.some(item => item.start <= end && item.end >= start)) {
        throw new Error("Dates overlap another request.");
    }
    const year = start.slice(0,4);
    const used = existing.filter(item => item.start.startsWith(year)).reduce((sum,item) => sum + item.days, 0);
    if (used + days > 24) throw new Error("Annual leave limit is 24 days including pending requests.");
    await Leave.create({employee, type, start, end, days, reason});
    res.status(201).json({message: "Leave requested."});
});

app.put("/api/leaves/:id/status", async (req, res) => {
    const {status} = req.body;
    if (!["Approved", "Rejected"].includes(status)) throw new Error("Invalid decision.");
    const leave = await Leave.findById(req.params.id);
    if (!leave) return res.status(404).json({message: "Leave not found."});
    const updated = await Leave.findOneAndUpdate({_id: leave.id, status: "Pending"}, {status});
    if (!updated) throw new Error("Already reviewed.");
    res.json({message: "Leave " + status.toLowerCase() + "."});
});

// 5. Payroll
app.get("/api/payroll", async (req, res) => {
    res.json(await Payroll.find({}).populate("employee", "name employeeId").sort({month: -1}));
});

app.post("/api/payroll", async (req, res) => {
    const {employee, month, allowances, deductions} = req.body;
    if (typeof employee !== "string") throw new Error("Choose an employee.");
    const person = await Employee.findById(employee);
    if (!person || person.status !== "Active" || !person.salary) throw new Error("Select an active employee with a salary.");
    if (typeof month !== "string" || !/^\d{4}-(0[1-9]|1[0-2])$/.test(month)) throw new Error("Invalid month.");
    if (![allowances, deductions].every(n => Number.isFinite(n) && n >= 0)) throw new Error("Enter valid amounts.");
    const basic = person.salary;
    const netPay = Math.round((basic + allowances - deductions) * 100) / 100;
    if (netPay < 0) throw new Error("Deductions exceed earnings.");
    await Payroll.create({employee, month, basic, allowances, deductions, netPay});
    res.status(201).json({message: "Salary slip generated."});
});

// Common error handling
app.use((error, req, res, next) => {
    if (error.code === 11000) {
        return res.status(409).json({message: "Duplicate record. Check the ID, email, department or date."});
    }
    if (error.name === "ValidationError") {
        return res.status(400).json({message: Object.values(error.errors)[0].message});
    }
    if (error.name === "CastError" || error.status === 400) {
        return res.status(400).json({message: "Invalid request data."});
    }
    if (error.name === "Error") return res.status(400).json({message: error.message});
    res.status(500).json({message: "Could not complete request."});
});

// Start the server after MongoDB connects
const port = process.env.PORT || 3000;
await connectDB();
app.listen(port, "127.0.0.1", () => console.log("HRMS running on port " + port));
