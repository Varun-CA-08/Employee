import React, { useState, useEffect } from "react";
import axios from "axios"; // npm install axios

function Employee() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    department: "",
  });

  const [employees, setEmployees] = useState([]);
  const [isEditing, setIsEditing] = useState(false);
  const [editingId, setEditingId] = useState(null);

  const API_URL = "http://localhost:5000/api/employees";

  // Fetch employees on load
  useEffect(() => {
    fetchEmployees();
  }, []);

  const fetchEmployees = async () => {
    try {
      const res = await axios.get(API_URL);
      setEmployees(res.data);
    } catch (err) {
      console.error("Error fetching employees:", err);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      if (isEditing) {
        await axios.put(`${API_URL}/${editingId}`, formData);
      } else {
        await axios.post(API_URL, formData);
      }
      setFormData({ name: "", email: "", department: "" });
      setIsEditing(false);
      setEditingId(null);
      fetchEmployees();
    } catch (err) {
      console.error("Error submitting form:", err);
    }
  };

  const handleEdit = (id) => {
    const emp = employees.find((e) => e.id === id);
    setFormData({ name: emp.name, email: emp.email, department: emp.department });
    setIsEditing(true);
    setEditingId(id);
  };

  const handleDelete = async (id) => {
    try {
      await axios.delete(`${API_URL}/${id}`);
      fetchEmployees();
      if (editingId === id) {
        setIsEditing(false);
        setEditingId(null);
        setFormData({ name: "", email: "", department: "" });
      }
    } catch (err) {
      console.error("Error deleting employee:", err);
    }
  };

  return (
    <div className="container">
      <h2 className="header">Employee Profile</h2>
      <form onSubmit={handleSubmit}>
        {["name", "email", "department"].map((field) => (
          <div className="form-row" key={field}>
            <label htmlFor={field} className="label">
              {field.charAt(0).toUpperCase() + field.slice(1)}
            </label>
            <input
              type={field === "email" ? "email" : "text"}
              id={field}
              name={field}
              placeholder={`Enter your ${field}`}
              value={formData[field]}
              onChange={handleChange}
              className="input"
              required
            />
          </div>
        ))}
        <button type="submit" className="button">
          {isEditing ? "Update Profile" : "Submit Profile"}
        </button>
      </form>

      {employees.length > 0 && (
        <div className="employee-table" style={{ marginTop: "50px", width: "100%" }}>
          <h4>Employee List</h4>
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr>
                <th style={thStyle}>Name</th>
                <th style={thStyle}>Email</th>
                <th style={thStyle}>Department</th>
                <th style={thStyle}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {employees.map((emp) => (
                <tr key={emp.id}>
                  <td style={tdStyle}>{emp.name}</td>
                  <td style={tdStyle}>{emp.email}</td>
                  <td style={tdStyle}>{emp.department}</td>
                  <td style={tdStyle}>
                    <button
                      onClick={() => handleEdit(emp.id)}
                      className="button"
                      style={{ marginRight: "10px" }}
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDelete(emp.id)}
                      className="button"
                      style={{ backgroundColor: "#e74c3c", color: "#fff" }}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

const thStyle = {
  borderBottom: "2px solid #333",
  padding: "10px",
  backgroundColor: "#f0f0f0",
  textAlign: "left",
};

const tdStyle = {
  borderBottom: "1px solid #ccc",
  padding: "10px",
};

export default Employee;

