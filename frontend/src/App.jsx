
import Sidebar from "./components/Sidebar";
import Navbar from "./components/Navbar";
import Analytics from "./components/Analytics";
import RecentPatients from "./components/RecentPatients";

import { useEffect, useState } from "react";
import api from "./services/api";

import {
  Users,
  Stethoscope,
  CalendarDays,
  Clock
} from "lucide-react";

function App() {

  // Store actual patient count
  const [totalPatients, setTotalPatients] = useState(0);
  const [totalDoctors, setTotalDoctors] = useState(0);

  // Fetch patient count from backend

  useEffect(() => {

    const fetchPatientCount = async () => {
      try {
        const response = await api.get("/patients/");
        setTotalPatients(response.data.length);
      } catch (error) {
        console.error("Patient count error:", error);
      }
    };

    const fetchDoctorCount = async () => {
      try {
        const response = await api.get("/doctors/");
        setTotalDoctors(response.data.length);
      } catch (error) {
        console.error("Doctor count error:", error);
      }
    };

    fetchPatientCount();
    fetchDoctorCount();

  }, []);


  const stats = [
    {
      title: "Total Patients",
      value: totalPatients,
      icon: Users,
      color: "bg-blue-100 text-blue-600",
      subtitle: "Registered patients"
    },
    {
      title: "Total Doctors",
      value: totalDoctors,
      icon: Stethoscope,
      color: "bg-green-100 text-green-600",
      subtitle: "Available doctors"
    },
    {
      title: "Appointments",
      value: "42",
      icon: CalendarDays,
      color: "bg-purple-100 text-purple-600",
      subtitle: "Total appointments"
    },
    {
      title: "Pending",
      value: "08",
      icon: Clock,
      color: "bg-orange-100 text-orange-600",
      subtitle: "Pending appointments"
    }

  ];

  return (
    <div className="flex min-h-screen bg-gray-50">

      <Sidebar />

      <main className="flex-1 min-w-0">

        <Navbar />

        <div className="p-6 md:p-8">

          <div className="mb-8">
            <h2 className="text-2xl font-bold text-gray-800">
              Welcome to Hospital Dashboard
            </h2>

            <p className="text-gray-500 mt-2">
              Here's what's happening in your hospital today.
            </p>
          </div>

          {/* Statistics Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-6">

            {stats.map((item, index) => {

              const Icon = item.icon;

              return (
                <div
                  key={index}
                  className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm"
                >
                  <div className="flex items-center justify-between gap-3">

                    <div>
                      <p className="text-sm text-gray-500 font-medium">
                        {item.title}
                      </p>

                      <h3 className="text-3xl font-bold text-gray-800 mt-3">
                        {item.value}
                      </h3>
                    </div>

                    <div className={`p-4 rounded-xl shrink-0 ${item.color}`}>
                      <Icon size={25} />
                    </div>

                  </div>

                  <p className="text-xs text-gray-400 mt-4">
                    {item.subtitle}
                  </p>
                </div>
              );
            })}

          </div>

          {/* Patient Analytics */}
          <div className="mt-8">
            <Analytics />
          </div>

          {/* Recent Patients */}
          <div className="mt-8">
            <RecentPatients />
          </div>

        </div>
      </main>
    </div>
  );
}

export default App;
