import { useState } from "react";
import EmployeeSelect from "../Components/EmployeeSelect";

export default function Leaves({leaves, today, employees, save}) {
    const [employee, setEmployee] = useState("");
    const year = today.slice(0,4);
    const requests = leaves.filter(l => l.employee._id === employee && l.start.startsWith(year));
    const used = requests.filter(l => l.status !== "Rejected").reduce((sum,l) => sum + l.days, 0);

    async function apply(event) {
        event.preventDefault();
        const form = event.target;
        if (await save("post", "/leaves", {employee, ...Object.fromEntries(new FormData(form))})) form.reset();
    }

    function decide(id, status) {
        save("put", "/leaves/" + id + "/status", {status});
    }

    return <>
        <h1>Leave</h1>
        <section>
            <h2>Apply for leave</h2>
            <EmployeeSelect employees={employees} value={employee} onChange={setEmployee} />
            {employee && <p className="mb-3">Balance for {year} · {24-used} of 24 days available. Pending requests reserve days.</p>}
            <form className="fields" onSubmit={apply}>
                <label>Type<select name="type"><option>Casual</option><option>Sick</option><option>Earned</option></select></label>
                <label>From<input type="date" name="start" required /></label>
                <label>To<input type="date" name="end" required /></label>
                <label>Reason<input name="reason" required /></label>
                <div><button disabled={!employee}>Apply</button></div>
            </form>
        </section>
        <section>
            <h2>Request history</h2>
            {!leaves.length && <p>No requests yet.</p>}
            {leaves.map(l => <div className="line" key={l._id}>
                <div><b>{l.employee.name} · {l.type}</b><p>{l.reason}</p></div>
                <span>{l.start} to {l.end} ({l.days}d)</span>
                <span className={l.status}>{l.status}</span>
                {l.status === "Pending" &&
                    <div><button onClick={() => decide(l._id,"Approved")}>Approve</button>
                    <button className="danger" onClick={() => decide(l._id,"Rejected")}>Reject</button></div>}
            </div>)}
        </section>
    </>;
}
