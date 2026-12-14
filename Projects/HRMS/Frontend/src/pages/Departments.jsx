import { useState } from "react";

export default function Departments({departments, employees, save}) {
    const [edit, setEdit] = useState(null);
    const managers = employees.filter(e => e.role === "Manager" && e.status === "Active");

    async function submit(event) {
        event.preventDefault();
        const form = event.target;
        const body = Object.fromEntries(new FormData(form));
        const ok = edit ? await save("put", "/departments/" + edit._id, body)
                        : await save("post", "/departments", body);
        if (ok) { form.reset(); setEdit(null); }
    }

    return <>
        <h1>Departments</h1>
        <section>
            <h2>{edit ? "Edit department" : "New department"}</h2>
            <form className="fields" key={edit?._id || "new"} onSubmit={submit}>
                <label>Name<input name="name" defaultValue={edit?.name} required /></label>
                <label>Description<input name="description" defaultValue={edit?.description} /></label>
                <label>Manager<select name="manager" defaultValue={edit?.manager?._id}>
                    <option value="">Unassigned</option>
                    {managers.map(e => <option key={e._id} value={e._id}>{e.name}</option>)}
                </select></label>
                <div><button>Save department</button>
                    {edit && <button type="button" className="light" onClick={() => setEdit(null)}>Cancel</button>}
                </div>
            </form>
        </section>
        <section>
            <h2>Department directory</h2>
            {!departments.length && <p>Create a department first. You can assign a manager after adding employees.</p>}
            {departments.map(d => <div key={d._id} className="line">
                <div><b>{d.name}</b><p>{d.description}</p></div>
                <span>{d.manager?.name || "Unassigned"}</span>
                <span>{employees.filter(e => e.department === d._id).length} staff</span>
                <button className="light" onClick={() => {setEdit(d); window.scrollTo(0,0);}}>Edit</button>
            </div>)}
        </section>
    </>;
}
