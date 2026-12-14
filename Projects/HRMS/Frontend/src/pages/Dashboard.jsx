import { Link } from "react-router-dom";

function Bar({label, count, total}) {
    return <div className="bar">
        <div className="heading"><span>{label}</span><b>{count}</b></div>
        <progress max={total || 1} value={count} />
    </div>;
}

export default function Dashboard({employees, departments, records, leaves, payroll, today}) {
    const active = employees.filter(e => e.status === "Active");
    const month = today.slice(0,7);
    const present = active.filter(e => records.some(r => r.date === today && r.employee._id === e._id));
    const pending = leaves.filter(l => l.status === "Pending");
    const paid = payroll.filter(p => p.month === month).reduce((sum,p) => sum + p.netPay, 0);
    return <>
        <div className="heading"><h1>Dashboard</h1><p>{today} · IST</p></div>
        <div className="stats">
            <Link to="/employees">Total employees<b>{employees.length}</b></Link>
            <Link to="/attendance">Present today<b>{present.length}</b></Link>
            <Link to="/leaves">Pending requests<b>{pending.length}</b></Link>
            <Link to="/payroll">Monthly payroll<b>₹{paid.toLocaleString("en-IN")}</b></Link>
        </div>
        {!departments.length && <section>
            <h2>Set up your first department</h2>
            <p><Link to="/departments">Create a department</Link>, then add employees and assign a manager.</p>
        </section>}
        <div className="row">
            
                <div className="col-md-6"><section>
                    <h2>Attendance today</h2>
                    <Bar label="Present" count={present.length} total={active.length} />
                    <Bar label="Absent / no check-in" count={active.length-present.length} total={active.length} />
                    <p>Based on {active.length} active employees.</p>
                </section></div>
                <div className="col-md-6"><section>
                    <h2>Employees by department</h2>
                    {departments.map(d => <Bar key={d._id} label={d.name} count={employees.filter(e => e.department === d._id).length} total={employees.length} />)}
                    <Bar label="Unassigned" count={employees.filter(e => !e.department).length} total={employees.length} />
                </section></div>

            <div className="col-md-6"><section>
                <h2>Pending leave</h2>
                {!pending.length && <p>No pending requests.</p>}
                {pending.slice(0,4).map(l => <p key={l._id}>{l.employee.name} · {l.type} · {l.days} days</p>)}
                <Link to="/leaves">View leave history →</Link>
            </section></div>
        </div>
    </>;
}
