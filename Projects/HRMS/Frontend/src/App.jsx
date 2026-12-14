import { useState, useEffect } from "react";
import { NavLink, Routes, Route, Navigate } from "react-router-dom";
import api from "./api";
import Dashboard from "./pages/Dashboard";
import Employees from "./pages/Employees";
import Departments from "./pages/Departments";
import Attendance from "./pages/Attendance";
import Leaves from "./pages/Leaves";
import Payroll from "./pages/Payroll";

function App() {
    const [data, setData] = useState(null);
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");

    function showError(err) {
        setError(err.response?.data.message || "Could not connect. Check the backend.");
    }

    async function loadData() {
        setError("");
        try {
            const employees = await api.get("/employees");
            const departments = await api.get("/departments");
            const attendance = await api.get("/attendance");
            const leaves = await api.get("/leaves");
            const payroll = await api.get("/payroll");
            setData({
                employees: employees.data, departments: departments.data,
                records: attendance.data.records, today: attendance.data.today,
                leaves: leaves.data, payroll: payroll.data
            });
        } catch (err) {
            showError(err);
        }
    }

    useEffect(() => {
        loadData();
    }, []);

    // Reload the lists after a successful add, edit or delete.
    async function save(method, url, body) {
        setMessage("");
        try {
            const response = await api({method, url, data: body});
            setMessage(response.data.message);
            await loadData();
            return true;
        } catch (err) {
            showError(err);
            return false;
        } finally {
            window.scrollTo(0, 0);
        }
    }

    const props = { ...data, save };
    return <>
        <header><div className="container top">
            <strong><span className="logo">H</span> HRMS</strong>
        </div></header>
        <nav onClick={() => { setMessage(""); setError(""); }}>
            <div className="container links">
                <NavLink to="/">Dashboard</NavLink>
                <NavLink to="/employees">Employees</NavLink>
                <NavLink to="/departments">Departments</NavLink>
                <NavLink to="/attendance">Attendance</NavLink>
                <NavLink to="/leaves">Leave</NavLink>
                <NavLink to="/payroll">Payroll</NavLink>
            </div>
        </nav>
        <main className="container py-4">
            {error && <p role="alert" className="alert alert-danger">{error} <button onClick={loadData}>Refresh</button></p>}
            {message && <p role="status" className="alert alert-success">{message}</p>}
            {!data && !error && <p>Loading records…</p>}
            {data && <Routes>
                <Route path="/" element={<Dashboard {...props} />} />
                <Route path="/employees" element={<Employees {...props} />} />
                <Route path="/departments" element={<Departments {...props} />} />
                <Route path="/attendance" element={<Attendance {...props} />} />
                <Route path="/leaves" element={<Leaves {...props} />} />
                <Route path="/payroll" element={<Payroll {...props} />} />
                <Route path="*" element={<Navigate to="/" />} />
            </Routes>}
        </main>
    </>;
}

export default App;
