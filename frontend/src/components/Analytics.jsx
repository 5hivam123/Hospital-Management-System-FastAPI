
import { useEffect, useState } from "react";
import api from "../Services/api";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer
} from "recharts";

function Analytics() {
  const [appointmentData, setAppointmentData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        const response = await api.get("/appointments/");
        const appointments = response.data;

        // Generate last 7 months dynamically
        const months = [];

        const today = new Date();

        for (let i = 6; i >= 0; i--) {
          const date = new Date(
            today.getFullYear(),
            today.getMonth() - i,
            1
          );

          const year = date.getFullYear();
          const month = date.getMonth();

          months.push({
            key: `${year}-${String(month + 1).padStart(2, "0")}`,
            month: date.toLocaleString("en-US", {
              month: "short"
            }),
            appointments: 0
          });
        }

        // Count appointments month-wise
        appointments.forEach((appointment) => {
          const key = appointment.appointment_date.slice(0, 7);

          const matchedMonth = months.find(
            (item) => item.key === key
          );

          if (matchedMonth) {
            matchedMonth.appointments += 1;
          }
        });

        setAppointmentData(months);

      } catch (error) {
        console.error("Analytics API Error:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchAnalytics();
  }, []);

  return (
    <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">

      <div className="mb-6">
        <h3 className="text-lg font-bold text-gray-800">
          Appointment Analytics
        </h3>

        <p className="text-sm text-gray-500">
          Monthly appointment statistics
        </p>
      </div>

      <div className="w-full h-72">

        {loading ? (
          <div className="h-full flex items-center justify-center text-gray-500">
            Loading analytics...
          </div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">

            <BarChart data={appointmentData}>

              <CartesianGrid
                strokeDasharray="3 3"
                vertical={false}
              />

              <XAxis
                dataKey="month"
                axisLine={false}
                tickLine={false}
              />

              <YAxis
                axisLine={false}
                tickLine={false}
                allowDecimals={false}
              />

              <Tooltip />

              <Bar
                dataKey="appointments"
                fill="#2563eb"
                radius={[6, 6, 0, 0]}
                barSize={35}
              />

            </BarChart>

          </ResponsiveContainer>
        )}

      </div>

    </div>
  );
}

export default Analytics;
