import { useState } from "react";

export default function Payroll({employees, today, payroll, save}) {
    const [month, setMonth] = useState(today.slice(0,7));
    const rows = payroll.filter(p => p.month === month);
    async function generate(event) {
        event.preventDefault();
        const body = Object.fromEntries(new FormData(event.target));
        body.allowances = Number(body.allowances);
        body.deductions = Number(body.deductions);
        await save("post", "/payroll", {...body, month});
    }
    return <>
        <h1>Payroll</h1>
        <section>
            <label>Pay month<input type="month" required value={month} onChange={e => setMonth(e.target.value)} /></label>
            <form className="fields mt-3" onSubmit={generate}>
                <label>Employee · Basic salary<select name="employee" required>
                    <option value="">Select employee</option>
                    {employees.filter(e => e.status === "Active" && e.salary > 0).map(e =>
                        <option key={e._id} value={e._id}>{e.name} ({e.employeeId}) · ₹{e.salary}</option>)}
                </select></label>
                <label>Allowances (₹)<input name="allowances" type="number" min="0" step="0.01" defaultValue="0" required /></label>
                <label>Deductions (₹)<input name="deductions" type="number" min="0" step="0.01" defaultValue="0" required /></label>
                <div><button>Generate slip</button></div>
            </form>
        </section>
        <section>
            <h2>Salary slips · {month}</h2>
            {!rows.length && <p>No slips for this month. Select another pay month to view history.</p>}
            {rows.map(p => <details key={p._id} className="slip">
                <summary>{p.employee.name} · {p.employee.employeeId} · <b>₹{p.netPay.toLocaleString("en-IN")}</b></summary>
                <p>Basic ₹{p.basic} + Allowances ₹{p.allowances} − Deductions ₹{p.deductions}</p>
                <strong>Net pay ₹{p.netPay.toLocaleString("en-IN")}</strong>
            </details>)}
        </section>
    </>;
}
