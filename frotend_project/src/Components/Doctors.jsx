import React, { useState, useEffect } from "react";

function Doctors() {
  const [doctors, setDoctors] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({
    DoctorCode: "",
    DoctorName: "",
    Specialization: "",
    Telephone: "",
    Email: "",
    HireDate: "",
  });

  useEffect(() => {
    fetchDoctors();
  }, []);

  const fetchDoctors = async () => {
    try {
      const response = await fetch("http://localhost:5000/api/doctors", {
        credentials: "include",
      });
      const data = await response.json();
      setDoctors(data);
    } catch (error) {
      console.error("Error fetching doctors:", error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const url = editingId 
        ? `http://localhost:5000/api/doctors/${editingId}` 
        : "http://localhost:5000/api/doctors";
      const method = editingId ? "PUT" : "POST";

      const response = await fetch(url, {
        method: method,
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(formData),
      });
      
      if (response.ok) {
        alert(editingId ? "Doctor updated successfully!" : "Doctor added successfully!");
        setShowForm(false);
        setEditingId(null);
        setFormData({
          DoctorCode: "",
          DoctorName: "",
          Specialization: "",
          Telephone: "",
          Email: "",
          HireDate: "",
        });
        fetchDoctors();
      }
    } catch (error) {
      console.error("Error saving doctor:", error);
    }
  };

  const handleEdit = (doctor) => {
    setFormData({
      DoctorCode: doctor.DoctorCode,
      DoctorName: doctor.DoctorName,
      Specialization: doctor.Specialization,
      Telephone: doctor.Telephone,
      Email: doctor.Email || "",
      HireDate: doctor.HireDate ? doctor.HireDate.slice(0, 10) : "",
    });
    setEditingId(doctor.DoctorCode);
    setShowForm(true);
  };

  const handleDelete = async (doctorCode) => {
    if (window.confirm("Are you sure you want to delete this doctor?")) {
      try {
        const response = await fetch(`http://localhost:5000/api/doctors/${doctorCode}`, {
          method: "DELETE",
          credentials: "include",
        });
        
        if (response.ok) {
          alert("Doctor deleted successfully!");
          fetchDoctors();
        } else {
          alert("Failed to delete doctor. They might have appointments.");
        }
      } catch (error) {
        console.error("Error deleting doctor:", error);
        alert("Error deleting doctor");
      }
    }
  };

  const cancelForm = () => {
    setShowForm(false);
    setEditingId(null);
    setFormData({
      DoctorCode: "",
      DoctorName: "",
      Specialization: "",
      Telephone: "",
      Email: "",
      HireDate: "",
    });
  };

  return (
    <div>
      <div className="flex justify-between mb-4">
        <h1 className="text-2xl font-bold">Doctor Management</h1>
        <button
          onClick={() => {
            setShowForm(!showForm);
            setEditingId(null);
          }}
          className="bg-green-500 text-white px-4 py-2 rounded hover:bg-green-600 transition"
        >
          + Add Doctor
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="bg-gray-100 p-4 rounded mb-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <input
              type="text"
              placeholder="Doctor Code (e.g., DOC001)"
              className="p-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
              value={formData.DoctorCode}
              onChange={(e) => setFormData({ ...formData, DoctorCode: e.target.value })}
              required
              disabled={editingId !== null}
            />
            <input
              type="text"
              placeholder="Doctor Name"
              className="p-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
              value={formData.DoctorName}
              onChange={(e) => setFormData({ ...formData, DoctorName: e.target.value })}
              required
            />
            <input
              type="text"
              placeholder="Specialization"
              className="p-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
              value={formData.Specialization}
              onChange={(e) => setFormData({ ...formData, Specialization: e.target.value })}
              required
            />
            <input
              type="tel"
              placeholder="Telephone"
              className="p-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
              value={formData.Telephone}
              onChange={(e) => setFormData({ ...formData, Telephone: e.target.value })}
              required
            />
            <input
              type="email"
              placeholder="Email"
              className="p-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
              value={formData.Email}
              onChange={(e) => setFormData({ ...formData, Email: e.target.value })}
            />
            <input
              type="date"
              className="p-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
              value={formData.HireDate}
              onChange={(e) => setFormData({ ...formData, HireDate: e.target.value })}
              required
            />
            <div className="col-span-2 flex gap-2">
              <button
                type="submit"
                className="bg-blue-500 text-white p-2 rounded hover:bg-blue-600 transition flex-1"
              >
                {editingId ? "Update Doctor" : "Save Doctor"}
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
              <th className="border p-2">Code</th>
              <th className="border p-2">Name</th>
              <th className="border p-2">Specialization</th>
              <th className="border p-2">Telephone</th>
              <th className="border p-2">Email</th>
              <th className="border p-2">Hire Date</th>
              <th className="border p-2">Actions</th>
            </tr>
          </thead>
          <tbody>
            {doctors.map((doctor) => (
              <tr key={doctor.DoctorCode}>
                <td className="border p-2">{doctor.DoctorCode}</td>
                <td className="border p-2">{doctor.DoctorName}</td>
                <td className="border p-2">{doctor.Specialization}</td>
                <td className="border p-2">{doctor.Telephone}</td>
                <td className="border p-2">{doctor.Email}</td>
                <td className="border p-2">{doctor.HireDate ? new Date(doctor.HireDate).toLocaleDateString() : ""}</td>
                <td className="border p-2">
                  <button
                    onClick={() => handleEdit(doctor)}
                    className="bg-yellow-500 text-white px-2 py-1 rounded mr-1 hover:bg-yellow-600 transition"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => handleDelete(doctor.DoctorCode)}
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

export default Doctors;