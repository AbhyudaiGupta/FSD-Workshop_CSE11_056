export default function EmployeeSelect({employees, value, onChange}) {
    return <label className="mb-3">Employee
        <select value={value} onChange={event => onChange(event.target.value)}>
            <option value="">Select employee</option>
            {employees.filter(e => e.status === "Active").map(e =>
                <option key={e._id} value={e._id}>{e.name} ({e.employeeId})</option>
            )}
        </select>
    </label>;
}
