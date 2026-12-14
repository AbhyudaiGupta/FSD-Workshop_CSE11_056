import EmployeeSelect from "../Components/EmployeeSelect";
import { useState } from "react";

function time(value) {
    if (!value) return "—";
    return new Date(value).toLocaleTimeString("en-IN", {timeZone: "Asia/Kolkata"});
}

export default function Attendance({records, today, employees, save}) {
    const [month, setMonth] = useState(today.slice(0,7));
    const [person, setPerson] = useState("");
    const [employee, setEmployee] = useState("");
    const entry = records.find(r => r.employee._id === employee && r.date === today);
    const rows = records.filter(r => r.date.startsWith(month) && (!person || r.employee._id === person));
    const total = rows.reduce((sum,r) => sum + (r.hours || 0), 0);

    return <>
        <h1>Attendance</h1>
        <section className="heading">
            <EmployeeSelect employees={employees} value={employee} onChange={setEmployee} />
            <div><h2>Today · {today}</h2><p>In {time(entry?.checkIn)} / Out {time(entry?.checkOut)} IST</p></div>
            {employee && !entry && <button onClick={() => save("post", "/attendance/checkin", {employee})}>Check in</button>}
            {entry && !entry.checkOut && <button onClick={() => save("post", "/attendance/checkout", {employee})}>Check out</button>}
            {entry?.checkOut && <b>{entry.hours.toFixed(2)} hours</b>}
        </section>
        <section>
            <h2>Monthly attendance report</h2>
            <div className="fields">
                <label>Month<input type="month" value={month} onChange={e => setMonth(e.target.value)} /></label>
                <label>Employee<select onChange={e => setPerson(e.target.value)}>
                    <option value="">All employees</option>
                    {employees.map(e => <option key={e._id} value={e._id}>{e.name} · {e.employeeId}</option>)}
                </select></label>
            </div>
            <p className="my-3">{rows.length} check-ins · {total.toFixed(2)} completed hours</p>
            <div className="table-responsive"><table>
                <thead><tr><th>Date</th><th>Employee</th><th>In (IST)</th><th>Out (IST)</th><th>Hours</th></tr></thead>
                <tbody>{rows.map(r => <tr key={r._id}>
                    <td>{r.date}</td><td>{r.employee.name} · {r.employee.employeeId}</td>
                    <td>{time(r.checkIn)}</td><td>{time(r.checkOut)}</td><td>{r.hours?.toFixed(2) ?? "Open"}</td>
                </tr>)}</tbody>
            </table></div>
            {!rows.length && <p>No attendance recorded for this selection.</p>}
        </section>
    </>;
}
