import { useState } from "react";

export default function Employees({employees, departments, save}) {
    const [edit, setEdit] = useState(null);
    const [search, setSearch] = useState("");
    const [department, setDepartment] = useState("");
    const [status, setStatus] = useState("");

    const filtered = employees.filter(e =>
        (e.name + " " + e.employeeId + " " + e.email).toLowerCase().includes(search.toLowerCase())
        && (!department || e.department === department) && (!status || e.status === status)
    );

    async function submit(event) {
        event.preventDefault();
        const body = Object.fromEntries(new FormData(event.target));
        const ok = edit._id ? await save("put", "/employees/" + edit._id, body)
                            : await save("post", "/employees", body);
        if (ok) setEdit(null);
    }

    return <>
        <div className="heading">
            <h1>Employees</h1>
            <button onClick={() => setEdit({})}>+ Add employee</button>
        </div>
        {edit && <section>
            <h2>{edit._id ? "Edit profile" : "New employee"}</h2>
            {!departments.length && <p>Create a department in Departments first.</p>}
            <form key={edit._id || "new"} className="fields" onSubmit={submit}>
                <label>Employee ID<input name="employeeId" defaultValue={edit.employeeId} required /></label>
                <label>Name<input name="name" defaultValue={edit.name} required /></label>
                <label>Email<input name="email" type="email" defaultValue={edit.email} required /></label>
                <label>Phone<input name="phone" pattern="[0-9]{10}" title="10 digits" defaultValue={edit.phone} required /></label>
                <label>Department<select name="department" defaultValue={edit.department} required>
                    <option value="">Select department</option>
                    {departments.map(d => <option key={d._id} value={d._id}>{d.name}</option>)}
                </select></label>
                <label>Designation<input name="designation" defaultValue={edit.designation} required /></label>
                <label>Joining date<input name="joiningDate" type="date" defaultValue={edit.joiningDate?.slice(0,10)} required /></label>
                <label>Monthly basic (₹)<input name="salary" type="number" min="0" step="0.01" defaultValue={edit.salary} required /></label>
                <label>Role<select name="role" defaultValue={edit.role}>
                    <option>Employee</option><option>Manager</option><option>Admin</option>
                </select></label>
                <label>Status<select name="status" defaultValue={edit.status}>
                    <option>Active</option><option>Inactive</option>
                </select></label>
                <div><button>Save</button><button type="button" className="light" onClick={() => setEdit(null)}>Cancel</button></div>
            </form>
        </section>}
        <section>
            <div className="fields mb-3">
                <label>Search<input type="search" placeholder="Name, ID or email" onChange={e => setSearch(e.target.value)} /></label>
                <label>Department<select onChange={e => setDepartment(e.target.value)}>
                    <option value="">All departments</option>
                    {departments.map(d => <option key={d._id} value={d._id}>{d.name}</option>)}
                </select></label>
                <label>Status<select onChange={e => setStatus(e.target.value)}>
                    <option value="">All statuses</option><option>Active</option><option>Inactive</option>
                </select></label>
            </div>
            {!filtered.length && <p>No matching employees.</p>}
            {filtered.map(e => <div className="line" key={e._id}>
                <details>
                    <summary><b>{e.name}</b> · {e.employeeId}</summary>
                    <p>{e.email} · {e.phone}</p>
                    <p>{e.role} · Joined {e.joiningDate.slice(0,10)}</p>
                    {e.salary != null && <p>Monthly basic ₹{e.salary.toLocaleString("en-IN")}</p>}
                </details>
                <span>{departments.find(d => d._id === e.department)?.name || "Unassigned"} · {e.designation || e.role}</span>
                <span className={e.status}>{e.status}</span>
                <div>
                    <button className="light" onClick={() => {setEdit(e); window.scrollTo(0,0);}}>Edit</button>
                    <button className="danger" onClick={async () => {
                        if (confirm("Delete " + e.name + "?") && await save("delete", "/employees/" + e._id)) setEdit(null);
                    }}>Delete</button>
                </div>
            </div>)}
        </section>
    </>;
}
