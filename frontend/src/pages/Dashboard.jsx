
import { useEffect, useState } from "react";
import api from "../Services/api";

import Analytics from "../components/Analytics";
import RecentPatients from "../components/RecentPatients";
import RecentAppointments from "../components/RecentAppointments";
import {
  Users,
  Stethoscope,
  CalendarDays,
  Clock
} from "lucide-react";

function Dashboard() {
  const [totalPatients, setTotalPatients] = useState(0);
  const [totalDoctors, setTotalDoctors] = useState(0);
  const [totalAppointments, setTotalAppointments] = useState(0);
  const [pendingAppointments, setPendingAppointments] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const [
          patientsResponse,
          doctorsResponse,
          appointmentsResponse
        ] = await Promise.all([
          api.get("/patients/"),
          api.get("/doctors/"),
          api.get("/appointments/")
        ]);

        const appointments = appointmentsResponse.data;

        setTotalPatients(patientsResponse.data.length);
        setTotalDoctors(doctorsResponse.data.length);
        setTotalAppointments(appointments.length);

        // Scheduled appointments are treated as pending.
        setPendingAppointments(
          appointments.filter(
            (appointment) => appointment.status === "Scheduled"
          ).length
        );

      } catch (error) {
        console.error("Dashboard API Error:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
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
      subtitle: "Registered doctors"
    },
    {
      title: "Appointments",
      value: totalAppointments,
      icon: CalendarDays,
      color: "bg-purple-100 text-purple-600",
      subtitle: "Total appointments"
    },
    {
      title: "Pending",
      value: pendingAppointments,
      icon: Clock,
      color: "bg-orange-100 text-orange-600",
      subtitle: "Scheduled appointments"
    }
  ];

  return (
    <>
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
                    {loading ? "..." : item.value}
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

      {/* Analytics */}
      <div className="mt-8">
        <Analytics />
      </div>

      {/* Recent Patients */}
      <div className="mt-8">
        <RecentPatients />
      </div>
      {/* Recent Appointments */}
<div className="mt-8">
  <RecentAppointments />
</div>
    </>
  );
}

export default Dashboard;
