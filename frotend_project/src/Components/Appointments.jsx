import React, { useState, useEffect } from "react";

function Appointments() {
  const [appointments, setAppointments] = useState([]);
  const [patients, setPatients] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    PatientID: "",
    DoctorCode: "",
    AppointmentDate: "",
    Diagnosis: "",
    Treatment: "",
    Status: "Scheduled",
  });

  useEffect(() => {
    fetchAppointments();
    fetchPatientsAndDoctors();
  }, []);

  const fetchAppointments = async () => {
    try {
      setLoading(true);
      const response = await fetch("http://localhost:5000/api/appointments", {
        credentials: "include",
      });
      const data = await response.json();
      setAppointments(data);
    } catch (error) {
      console.error("Error fetching appointments:", error);
    } finally {
      setLoading(false);
    }
  };

  const fetchPatientsAndDoctors = async () => {
    try {
      const [patientsRes, doctorsRes] = await Promise.all([
        fetch("http://localhost:5000/api/patients", { credentials: "include" }),
        fetch("http://localhost:5000/api/doctors/list", { credentials: "include" }),
      ]);
      setPatients(await patientsRes.json());
      setDoctors(await doctorsRes.json());
    } catch (error) {
      console.error("Error fetching data:", error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.AppointmentDate) {
      alert("Please select appointment date and time!");
      return;
    }

    try {
      setLoading(true);
      const url = editingId ? `http://localhost:5000/api/appointments/${editingId}` : "http://localhost:5000/api/appointments";
      const method = editingId ? "PUT" : "POST";

      const response = await fetch(url, {
        method: method,
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        alert(editingId ? "Appointment updated successfully!" : "Appointment added successfully!");
        resetForm();
        await fetchAppointments();
      } else {
        const error = await response.json();
        alert(`Error: ${error.message || "Failed to save appointment"}`);
      }
    } catch (error) {
      console.error("Error saving appointment:", error);
      alert("Error saving appointment. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (appointment) => {
    setFormData({
      PatientID: appointment.PatientID,
      DoctorCode: appointment.DoctorCode,
      AppointmentDate: appointment.AppointmentDate ? appointment.AppointmentDate.slice(0, 16) : "",
      Diagnosis: appointment.Diagnosis || "",
      Treatment: appointment.Treatment || "",
      Status: appointment.Status,
    });
    setEditingId(appointment.AppointmentID);
    setShowForm(true);
  };

  const handleDelete = async (id, patientName) => {
    if (window.confirm(`Are you sure you want to delete appointment #${id} for ${patientName}?`)) {
      try {
        setLoading(true);
        const response = await fetch(`http://localhost:5000/api/appointments/${id}`, {
          method: "DELETE",
          credentials: "include",
        });
        
        if (response.ok) {
          alert("Appointment deleted successfully!");
          await fetchAppointments();
        } else {
          const error = await response.json();
          alert(`Error: ${error.message || "Failed to delete appointment"}`);
        }
      } catch (error) {
        console.error("Error deleting appointment:", error);
        alert("Error deleting appointment. Please try again.");
      } finally {
        setLoading(false);
      }
    }
  };

  const resetForm = () => {
    setShowForm(false);
    setEditingId(null);
    setFormData({
      PatientID: "",
      DoctorCode: "",
      AppointmentDate: "",
      Diagnosis: "",
      Treatment: "",
      Status: "Scheduled",
    });
  };

  const cancelForm = () => {
    if (window.confirm("Cancel editing? Any unsaved changes will be lost.")) {
      resetForm();
    }
  };

  const getStatusColor = (status) => {
    switch(status) {
      case 'Completed': return 'bg-green-100 text-green-800';
      case 'Cancelled': return 'bg-red-100 text-red-800';
      case 'In Progress': return 'bg-blue-100 text-blue-800';
      default: return 'bg-yellow-100 text-yellow-800';
    }
  };

  return (
    <div>
      <div className="flex justify-between mb-4">
        <h1 className="text-2xl font-bold">Appointment Management</h1>
        <button
          onClick={() => {
            if (showForm) {
              cancelForm();
            } else {
              setShowForm(true);
              setEditingId(null);
            }
          }}
          className="bg-green-500 text-white px-4 py-2 rounded hover:bg-green-600 transition"
        >
          {showForm ? "Cancel" : "+ Add Appointment"}
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="bg-gray-100 p-4 rounded mb-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <select
              className="p-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
              value={formData.PatientID}
              onChange={(e) => setFormData({ ...formData, PatientID: e.target.value })}
              required
            >
              <option value="">Select Patient</option>
              {patients.map((p) => (
                <option key={p.PatientID} value={p.PatientID}>
                  {p.FirstName} {p.LastName}
                </option>
              ))}
            </select>
            
            <select
              className="p-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
              value={formData.DoctorCode}
              onChange={(e) => setFormData({ ...formData, DoctorCode: e.target.value })}
              required
            >
              <option value="">Select Doctor</option>
              {doctors.map((d) => (
                <option key={d.DoctorCode} value={d.DoctorCode}>
                  {d.DoctorName} - {d.Specialization}
                </option>
              ))}
            </select>
            
            <input
              type="datetime-local"
              className="p-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
              value={formData.AppointmentDate}
              onChange={(e) => setFormData({ ...formData, AppointmentDate: e.target.value })}
              required
            />
            
            <select
              className="p-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
              value={formData.Status}
              onChange={(e) => setFormData({ ...formData, Status: e.target.value })}
            >
              <option>Scheduled</option>
              <option>In Progress</option>
              <option>Completed</option>
              <option>Cancelled</option>
            </select>
            
            <input
              type="text"
              placeholder="Diagnosis"
              className="p-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
              value={formData.Diagnosis}
              onChange={(e) => setFormData({ ...formData, Diagnosis: e.target.value })}
            />
            
            <input
              type="text"
              placeholder="Treatment"
              className="p-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
              value={formData.Treatment}
              onChange={(e) => setFormData({ ...formData, Treatment: e.target.value })}
            />
            
            <div className="col-span-2 flex gap-2">
              <button
                type="submit"
                disabled={loading}
                className="bg-blue-500 text-white p-2 rounded hover:bg-blue-600 transition flex-1 disabled:bg-gray-400"
              >
                {loading ? "Processing..." : (editingId ? "Update Appointment" : "Save Appointment")}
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

      {loading && !showForm && (
        <div className="text-center py-4">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
          <p className="mt-2">Loading appointments...</p>
        </div>
      )}

      <div className="overflow-x-auto">
        <table className="w-full border-collapse border">
          <thead className="bg-gray-200">
            <tr>
              <th className="border p-2">ID</th>
              <th className="border p-2">Patient</th>
              <th className="border p-2">Doctor</th>
              <th className="border p-2">Specialization</th>
              <th className="border p-2">Date & Time</th>
              <th className="border p-2">Diagnosis</th>
              <th className="border p-2">Treatment</th>
              <th className="border p-2">Status</th>
              <th className="border p-2">Actions</th>
            </tr>
          </thead>
          <tbody>
            {appointments.length === 0 ? (
              <tr>
                <td colSpan="9" className="text-center p-4">
                  No appointments found. Click "Add Appointment" to create one.
                </td>
              </tr>
            ) : (
              appointments.map((a) => (
                <tr key={a.AppointmentID} className="hover:bg-gray-50">
                  <td className="border p-2">{a.AppointmentID}</td>
                  <td className="border p-2">{a.PatientName}</td>
                  <td className="border p-2">{a.DoctorName}</td>
                  <td className="border p-2">{a.Specialization}</td>
                  <td className="border p-2">{new Date(a.AppointmentDate).toLocaleString()}</td>
                  <td className="border p-2">{a.Diagnosis || "-"}</td>
                  <td className="border p-2">{a.Treatment || "-"}</td>
                  <td className="border p-2">
                    <span className={`px-2 py-1 rounded text-sm ${getStatusColor(a.Status)}`}>
                      {a.Status}
                    </span>
                  </td>
                  <td className="border p-2">
                    <button
                      onClick={() => handleEdit(a)}
                      disabled={loading}
                      className="bg-yellow-500 text-white px-2 py-1 rounded mr-1 hover:bg-yellow-600 transition disabled:bg-gray-400"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDelete(a.AppointmentID, a.PatientName)}
                      disabled={loading}
                      className="bg-red-500 text-white px-2 py-1 rounded hover:bg-red-600 transition disabled:bg-gray-400"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
      
      <div className="mt-4 text-sm text-gray-600">
        Total Appointments: {appointments.length}
      </div>
    </div>
  );
}

export default Appointments;