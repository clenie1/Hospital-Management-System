import React, { useState, useEffect } from "react";

function Patients() {
  const [patients, setPatients] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({
    FirstName: "",
    LastName: "",
    Gender: "Male",
    Telephone: "",
    Address: "",
    RegistrationDate: new Date().toISOString().slice(0, 10),
  });

  useEffect(() => {
    fetchPatients();
  }, []);

  const fetchPatients = async () => {
    try {
      const response = await fetch("http://localhost:5000/api/patients", {
        credentials: "include",
      });
      const data = await response.json();
      setPatients(data);
    } catch (error) {
      console.error("Error fetching patients:", error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const url = editingId 
        ? `http://localhost:5000/api/patients/${editingId}` 
        : "http://localhost:5000/api/patients";
      const method = editingId ? "PUT" : "POST";

      const response = await fetch(url, {
        method: method,
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(formData),
      });
      
      if (response.ok) {
        alert(editingId ? "Patient updated successfully!" : "Patient added successfully!");
        setShowForm(false);
        setEditingId(null);
        setFormData({
          FirstName: "",
          LastName: "",
          Gender: "Male",
          Telephone: "",
          Address: "",
          RegistrationDate: new Date().toISOString().slice(0, 10),
        });
        fetchPatients();
      }
    } catch (error) {
      console.error("Error saving patient:", error);
    }
  };

  const handleEdit = (patient) => {
    setFormData({
      FirstName: patient.FirstName,
      LastName: patient.LastName,
      Gender: patient.Gender,
      Telephone: patient.Telephone,
      Address: patient.Address || "",
      RegistrationDate: patient.RegistrationDate ? patient.RegistrationDate.slice(0, 10) : "",
    });
    setEditingId(patient.PatientID);
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this patient?")) {
      try {
        const response = await fetch(`http://localhost:5000/api/patients/${id}`, {
          method: "DELETE",
          credentials: "include",
        });
        
        if (response.ok) {
          alert("Patient deleted successfully!");
          fetchPatients();
        } else {
          alert("Failed to delete patient. They might have appointments.");
        }
      } catch (error) {
        console.error("Error deleting patient:", error);
        alert("Error deleting patient");
      }
    }
  };

  const cancelForm = () => {
    setShowForm(false);
    setEditingId(null);
    setFormData({
      FirstName: "",
      LastName: "",
      Gender: "Male",
      Telephone: "",
      Address: "",
      RegistrationDate: new Date().toISOString().slice(0, 10),
    });
  };

  return (
    <div>
      <div className="flex justify-between mb-4">
        <h1 className="text-2xl font-bold">Patient Management</h1>
        <button 
          onClick={() => {
            setShowForm(!showForm);
            setEditingId(null);
          }}
          className="bg-green-500 text-white px-4 py-2 rounded hover:bg-green-600 transition"
        >
          + Add Patient
        </button>
      </div>
      
      {showForm && (
        <form onSubmit={handleSubmit} className="bg-gray-100 p-4 rounded mb-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <input
              type="text"
              placeholder="First Name"
              className="p-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
              value={formData.FirstName}
              onChange={(e) => setFormData({ ...formData, FirstName: e.target.value })}
              required
            />
            <input
              type="text"
              placeholder="Last Name"
              className="p-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
              value={formData.LastName}
              onChange={(e) => setFormData({ ...formData, LastName: e.target.value })}
              required
            />
            <select 
              className="p-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
              value={formData.Gender}
              onChange={(e) => setFormData({ ...formData, Gender: e.target.value })}
            >
              <option>Male</option>
              <option>Female</option>
              <option>Other</option>
            </select>
            <input
              type="tel"
              placeholder="Telephone"
              className="p-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
              value={formData.Telephone}
              onChange={(e) => setFormData({ ...formData, Telephone: e.target.value })}
              required/>
            <input type="text"placeholder="Address"className="p-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-500"  value={formData.Address} onChange={(e) => setFormData({ ...formData, Address: e.target.value })}/>
            <input type="date"
              className="p-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
              value={formData.RegistrationDate}
              onChange={(e) => setFormData({ ...formData, RegistrationDate: e.target.value })}
              required
            />
            <div className="col-span-2 flex gap-2">
              <button
                type="submit"
                className="bg-blue-500 text-white p-2 rounded hover:bg-blue-600 transition flex-1"
              >
                {editingId ? "Update Patient" : "Save Patient"}
              </button>
              <button
                type="button"
                onClick={cancelForm}
                className="bg-gray-500 text-white p-2 rounded hover:bg-gray-600 transition flex-1"
              >
                Cancel
              </button>
            </div>
          </div>
        </form>
      )}

      <div className="overflow-x-auto">
        <table className="w-full border-collapse border">
          <thead className="bg-gray-200">
            <tr>
              <th className="border p-2">ID</th>
              <th className="border p-2">Name</th>
              <th className="border p-2">Gender</th>
              <th className="border p-2">Telephone</th>
              <th className="border p-2">Address</th>
              <th className="border p-2">Registration Date</th>
              <th className="border p-2">Actions</th>
            </tr>
          </thead>
          <tbody>
            {patients.map((patient) => (
              <tr key={patient.PatientID}>
                <td className="border p-2">{patient.PatientID}</td>
                <td className="border p-2">{patient.FirstName} {patient.LastName}</td>
                <td className="border p-2">{patient.Gender}</td>
                <td className="border p-2">{patient.Telephone}</td>
                <td className="border p-2">{patient.Address}</td>
                <td className="border p-2">{patient.RegistrationDate ? new Date(patient.RegistrationDate).toLocaleDateString() : ""}</td>
                <td className="border p-2">
                  <button
                    onClick={() => handleEdit(patient)}
                    className="bg-yellow-500 text-white px-2 py-1 rounded mr-1 hover:bg-yellow-600 transition"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => handleDelete(patient.PatientID)}
                    className="bg-red-500 text-white px-2 py-1 rounded hover:bg-red-600 transition"
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default Patients;