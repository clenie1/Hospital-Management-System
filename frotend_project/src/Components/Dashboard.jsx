import React, { useState, useEffect } from "react";
import Patients from "./Patients";
import Doctors from "./Doctors";
import Appointments from "./Appointments";
import Reports from "./Reports";
import Logout from "./Logout";

function Dashboard({ onLogout }) {
  const [activePage, setActivePage] = useState("Home");
  const [stats, setStats] = useState({ patients: 0, doctors: 0, appointments: 0 });

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await fetch("http://localhost:5000/api/dashboard/stats", {
          credentials: "include"
        });
        const data = await response.json();
        setStats({
          patients: data.totalPatients || 0,
          doctors: data.totalDoctors || 0,
          appointments: data.totalAppointments || 0,
        });
      } catch (error) {
        console.error("Error fetching stats:", error);
      }
    };
    fetchStats();
  }, []);

  return (
    <div>
      {/* Navigation Menu Bar */}
      <nav className="bg-blue-600 text-white shadow-lg">
        <div className="container mx-auto px-4">
          <div className="flex justify-between items-center">
            <div className="flex space-x-4">
              <button onClick={() => setActivePage("Home")} className="px-4 py-3 hover:bg-blue-700 transition">Home</button>
              <button onClick={() => setActivePage("Patients")} className="px-4 py-3 hover:bg-blue-700 transition">Patients</button>
              <button onClick={() => setActivePage("Doctors")} className="px-4 py-3 hover:bg-blue-700 transition">Doctors</button>
              <button onClick={() => setActivePage("Appointments")} className="px-4 py-3 hover:bg-blue-700 transition">Appointments</button>
              <button onClick={() => setActivePage("Reports")} className="px-4 py-3 hover:bg-blue-700 transition">Reports</button>
            </div>
            <Logout onLogout={onLogout} />
          </div>
        </div>
      </nav>

      {/* Page Content */}
      <div className="container mx-auto px-4 py-6">
        {activePage === "Home" && (
          <div>
            <h1 className="text-2xl font-bold mb-6">Welcome to Hospital Management System</h1>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-blue-500 text-white p-6 rounded-lg shadow">
                <h3 className="text-lg">Total Patients</h3>
                <p className="text-4xl font-bold">{stats.patients}</p>
              </div>
              <div className="bg-green-500 text-white p-6 rounded-lg shadow">
                <h3 className="text-lg">Total Doctors</h3>
                <p className="text-4xl font-bold">{stats.doctors}</p>
              </div>
              <div className="bg-yellow-500 text-white p-6 rounded-lg shadow">
                <h3 className="text-lg">Total Appointments</h3>
                <p className="text-4xl font-bold">{stats.appointments}</p>
              </div>
            </div>
          </div>
        )}
        {activePage === "Patients" && <Patients />}
        {activePage === "Doctors" && <Doctors />}
        {activePage === "Appointments" && <Appointments />}
        {activePage === "Reports" && <Reports />}
      </div>
    </div>
  );
}

export default Dashboard;