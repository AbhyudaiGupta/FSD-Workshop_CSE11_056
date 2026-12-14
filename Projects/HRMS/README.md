# Human Resource Management System

A MERN application for maintaining employee records, recording attendance, reviewing leave requests and generating monthly salary slips.

## Setup

Use Node.js 22.12 or newer and MongoDB. Run the following from the HRMS folder.

1. Copy Backend/.env.example to Backend/.env. Set MONGO_URI to the connection string for your own HRMS database. The example uses local MongoDB.
2. Install the dependencies and build the React frontend.

```sh
npm --prefix Backend ci
npm --prefix Frontend ci
npm --prefix Frontend run build
```

3. Start Express.

```sh
cd Backend
npm start
```

Open http://127.0.0.1:3000 in your browser. For frontend development, run `npm --prefix Frontend run dev` in a second terminal from the HRMS folder. The Vite proxy expects the backend on port 3000.

The server uses the local loopback address. Anyone using this computer can access all records. Use sample data only.

## Using the app

- Create a department, add employees, then assign an active manager to the department.
- Select an employee to check in or out. The report groups attendance by month using Indian Standard Time.
- Submit leave dates and approve or reject the request. Pending and approved requests count towards a shared allowance of 24 calendar days per year.
- Select an employee and month to generate a salary slip. Net pay equals monthly basic salary plus allowances minus deductions.
- Use Inactive status for employees with historical records.

## Project structure

| Location | Purpose |
| --- | --- |
| Backend/express.js | REST endpoints and error handling |
| Backend/db.js | MongoDB connection |
| Backend/Employee, Department, Attendance, Leave, Payroll | Mongoose schemas |
| Frontend/src/App.jsx | Navigation and data loading |
| Frontend/src/pages | Dashboard and five management screens |
| Frontend/src/Components | Shared employee selector |
| Frontend/src/api.js | Axios client |