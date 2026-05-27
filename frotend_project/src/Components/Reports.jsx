import React, { useState, useEffect } from "react";

function Reports() {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchReports();
  }, []);

  const fetchReports = async () => {
    try {
      setLoading(true);
      const response = await fetch("http://localhost:5000/api/appointments", {
        credentials: "include"
      });
      const data = await response.json();
      
      if (Array.isArray(data)) {
        setAppointments(data);
      } else {
        setAppointments([]);
      }
      
      setError("");
    } catch (error) {
      console.error("Error fetching reports:", error);
      setError("Failed to load reports. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const printAppointmentReport = () => {
    const completedCount = appointments.filter(a => a.Status === "Completed").length;
    const scheduledCount = appointments.filter(a => a.Status === "Scheduled").length;
    const inProgressCount = appointments.filter(a => a.Status === "In Progress").length;
    const cancelledCount = appointments.filter(a => a.Status === "Cancelled").length;
    
    const printWindow = window.open('', '_blank');
    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>Appointment History Report</title>
          <script src="https://cdn.tailwindcss.com"></script>
          <style>
            @media print {
              body {
                print-color-adjust: exact;
                -webkit-print-color-adjust: exact;
              }
            }
          </style>
        </head>
        <body class="bg-white p-8">
          <div class="max-w-7xl mx-auto">
            <div class="text-center border-b-2 border-gray-300 pb-4 mb-6">
              <h1 class="text-3xl font-bold text-gray-800">Hospital Management System</h1>
              <h2 class="text-2xl font-semibold text-gray-600 mt-2">Appointment History Report</h2>
              <p class="text-gray-500 mt-2">Generated on: ${new Date().toLocaleString()}</p>
            </div>

            <div class="grid grid-cols-4 gap-4 mb-6">
              <div class="bg-blue-100 p-4 rounded-lg text-center">
                <p class="text-gray-600">Total Appointments</p>
                <p class="text-2xl font-bold text-blue-600">${appointments.length}</p>
              </div>
              <div class="bg-green-100 p-4 rounded-lg text-center">
                <p class="text-gray-600">Completed</p>
                <p class="text-2xl font-bold text-green-600">${completedCount}</p>
              </div>
              <div class="bg-yellow-100 p-4 rounded-lg text-center">
                <p class="text-gray-600">Scheduled</p>
                <p class="text-2xl font-bold text-yellow-600">${scheduledCount}</p>
              </div>
              <div class="bg-red-100 p-4 rounded-lg text-center">
                <p class="text-gray-600">Cancelled</p>
                <p class="text-2xl font-bold text-red-600">${cancelledCount}</p>
              </div>
            </div>

            <div class="overflow-x-auto">
              <table class="min-w-full bg-white border border-gray-300">
                <thead>
                  <tr class="bg-blue-600 text-white">
                    <th class="py-2 px-4 border text-left">ID</th>
                    <th class="py-2 px-4 border text-left">Patient Name</th>
                    <th class="py-2 px-4 border text-left">Doctor Name</th>
                    <th class="py-2 px-4 border text-left">Specialization</th>
                    <th class="py-2 px-4 border text-left">Appointment Date</th>
                    <th class="py-2 px-4 border text-left">Diagnosis</th>
                    <th class="py-2 px-4 border text-left">Treatment</th>
                    <th class="py-2 px-4 border text-left">Status</th>
                  </tr>
                </thead>
                <tbody>
                  ${appointments.map(a => `
                    <tr class="border-b">
                      <td class="py-2 px-4 border">${a.AppointmentID}</td>
                      <td class="py-2 px-4 border">${a.PatientName || "N/A"}</td>
                      <td class="py-2 px-4 border">${a.DoctorName || "N/A"}</td>
                      <td class="py-2 px-4 border">${a.Specialization || "N/A"}</td>
                      <td class="py-2 px-4 border">${new Date(a.AppointmentDate).toLocaleString()}</td>
                      <td class="py-2 px-4 border">${a.Diagnosis || "-"}</td>
                      <td class="py-2 px-4 border">${a.Treatment || "-"}</td>
                      <td class="py-2 px-4 border">${a.Status}</td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            </div>

            <div class="text-center mt-6 pt-4 border-t border-gray-300 text-gray-500 text-sm">
              <p>Total Appointments: ${appointments.length} | Generated by Hospital Management System</p>
            </div>
          </div>
        </body>
      </html>
    `);
    printWindow.document.close();
    printWindow.print();
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="text-xl text-gray-600">Loading reports...</div>
      </div>
    );
  }

  const completedCount = appointments.filter(a => a.Status === "Completed").length;
  const scheduledCount = appointments.filter(a => a.Status === "Scheduled").length;
  const inProgressCount = appointments.filter(a => a.Status === "In Progress").length;
  const cancelledCount = appointments.filter(a => a.Status === "Cancelled").length;

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-800">Appointment Reports</h1>
        <button 
          onClick={printAppointmentReport}
          className="bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-lg transition flex items-center gap-2 shadow-md"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z"></path>
          </svg>
          Print Report
        </button>
      </div>
      
      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4 mb-6">
        <div className="bg-blue-500 text-white p-4 rounded-lg shadow">
          <h3 className="text-sm">Total Appointments</h3>
          <p className="text-2xl font-bold">{appointments.length}</p>
        </div>
        <div className="bg-green-500 text-white p-4 rounded-lg shadow">
          <h3 className="text-sm">Completed</h3>
          <p className="text-2xl font-bold">{completedCount}</p>
        </div>
        <div className="bg-yellow-500 text-white p-4 rounded-lg shadow">
          <h3 className="text-sm">Scheduled</h3>
          <p className="text-2xl font-bold">{scheduledCount}</p>
        </div>
        <div className="bg-orange-500 text-white p-4 rounded-lg shadow">
          <h3 className="text-sm">In Progress</h3>
          <p className="text-2xl font-bold">{inProgressCount}</p>
        </div>
        <div className="bg-red-500 text-white p-4 rounded-lg shadow">
          <h3 className="text-sm">Cancelled</h3>
          <p className="text-2xl font-bold">{cancelledCount}</p>
        </div>
      </div>
      
      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg mb-4">
          {error}
        </div>
      )}
      
      <div className="bg-white rounded-lg shadow-md">
        <div className="p-6">
          <h2 className="text-xl font-semibold text-gray-800 mb-4">Appointment History</h2>
          <div className="overflow-x-auto">
            <table className="min-w-full bg-white border border-gray-200">
              <thead className="bg-gray-50">
                <tr className="bg-gray-100">
                  <th className="py-3 px-4 border-b text-left text-sm font-semibold text-gray-700">ID</th>
                  <th className="py-3 px-4 border-b text-left text-sm font-semibold text-gray-700">Patient Name</th>
                  <th className="py-3 px-4 border-b text-left text-sm font-semibold text-gray-700">Doctor Name</th>
                  <th className="py-3 px-4 border-b text-left text-sm font-semibold text-gray-700">Specialization</th>
                  <th className="py-3 px-4 border-b text-left text-sm font-semibold text-gray-700">Appointment Date</th>
                  <th className="py-3 px-4 border-b text-left text-sm font-semibold text-gray-700">Diagnosis</th>
                  <th className="py-3 px-4 border-b text-left text-sm font-semibold text-gray-700">Treatment</th>
                  <th className="py-3 px-4 border-b text-left text-sm font-semibold text-gray-700">Status</th>
                </tr>
              </thead>
              <tbody>
                {appointments.length > 0 ? (
                  appointments.map((a) => (
                    <tr key={a.AppointmentID} className="hover:bg-gray-50 transition-colors">
                      <td className="py-2 px-4 border-b text-sm">{a.AppointmentID}</td>
                      <td className="py-2 px-4 border-b text-sm">{a.PatientName || "N/A"}</td>
                      <td className="py-2 px-4 border-b text-sm">{a.DoctorName || "N/A"}</td>
                      <td className="py-2 px-4 border-b text-sm">{a.Specialization || "N/A"}</td>
                      <td className="py-2 px-4 border-b text-sm">{new Date(a.AppointmentDate).toLocaleString()}</td>
                      <td className="py-2 px-4 border-b text-sm">{a.Diagnosis || "-"}</td>
                      <td className="py-2 px-4 border-b text-sm">{a.Treatment || "-"}</td>
                      <td className="py-2 px-4 border-b text-sm">
                        <span className={`px-2 py-1 rounded-full text-xs font-semibold inline-block
                          ${a.Status === "Completed" ? "bg-green-100 text-green-800" : 
                            a.Status === "In Progress" ? "bg-blue-100 text-blue-800" : 
                            a.Status === "Cancelled" ? "bg-red-100 text-red-800" : 
                            "bg-yellow-100 text-yellow-800"}`}>
                          {a.Status}
                        </span>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="8" className="py-8 px-4 text-center text-gray-500">
                      No appointment records found
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <div className="mt-6 flex justify-end">
        <button 
          onClick={fetchReports}
          className="bg-gray-600 hover:bg-gray-700 text-white px-4 py-2 rounded-lg transition flex items-center gap-2 shadow"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"></path>
          </svg>
          Refresh Reports
        </button>
      </div>
    </div>
  );
}

export default Reports;