
import { useEffect, useState } from "react";
import api from "../Services/api";

function DoctorDashboard() {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [updatingId, setUpdatingId] = useState(null);
  const [selectedStatuses, setSelectedStatuses] = useState({});

  const user = JSON.parse(localStorage.getItem("user") || "{}");

  const fetchAppointments = async () => {
    try {
      setError("");
      const response = await api.get("/appointments/my-appointments");
      setAppointments(response.data);

      const statusValues = {};
      response.data.forEach((item) => {
        statusValues[item.id] = item.status;
      });
      setSelectedStatuses(statusValues);
    } catch (err) {
      setError(
        err.response?.data?.detail || "Unable to load appointments"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAppointments();
  }, []);

  const handleStatusUpdate = async (appointmentId) => {
    setUpdatingId(appointmentId);
    setMessage("");
    setError("");

    try {
      const response = await api.patch(
        `/appointments/${appointmentId}/status`,
        {
          status: selectedStatuses[appointmentId],
        }
      );

      setAppointments((previous) =>
        previous.map((item) =>
          item.id === appointmentId
            ? { ...item, status: response.data.status }
            : item
        )
      );

      setMessage(`Appointment #${appointmentId} updated successfully!`);
    } catch (err) {
      setError(
        err.response?.data?.detail || "Unable to update appointment"
      );
    } finally {
      setUpdatingId(null);
    }
  };

  const completed = appointments.filter(
    (item) => item.status === "Completed"
  ).length;

  const pending = appointments.filter(
    (item) => item.status === "Pending"
  ).length;

  const scheduled = appointments.filter(
    (item) => item.status === "Scheduled"
  ).length;

  const confirmed = appointments.filter(
    (item) => item.status === "Confirmed"
  ).length;

  const cancelled = appointments.filter(
    (item) => item.status === "Cancelled"
  ).length;

  const stats = [
    { title: "Total Appointments", value: appointments.length },
    { title: "Scheduled", value: scheduled },
    { title: "Confirmed", value: confirmed },
    { title: "Completed", value: completed },
    { title: "Pending", value: pending },
    { title: "Cancelled", value: cancelled },
  ];

  return (
    <div className="min-h-screen bg-gray-50 p-8">

      <h1 className="text-3xl font-bold text-gray-800">
        Doctor Dashboard
      </h1>

      <p className="text-gray-500 mt-2">
        Welcome, Dr. {user.name || "Doctor"}
      </p>

      {/* Statistics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mt-8">
        {stats.map((stat) => (
          <div
            key={stat.title}
            className="bg-white p-6 rounded-xl shadow-sm border"
          >
            <p className="text-gray-500">{stat.title}</p>
            <h2 className="text-3xl font-bold text-blue-600 mt-2">
              {stat.value}
            </h2>
          </div>
        ))}
      </div>

      {/* Appointments */}
      <div className="bg-white rounded-xl shadow-sm border mt-8 p-6">

        <h2 className="text-xl font-bold text-gray-800 mb-5">
          My Appointments
        </h2>

        {message && (
          <p className="bg-green-100 text-green-700 p-3 rounded mb-4">
            {message}
          </p>
        )}

        {error && (
          <p className="bg-red-100 text-red-600 p-3 rounded mb-4">
            {error}
          </p>
        )}

        {loading && (
          <p className="text-gray-500">Loading appointments...</p>
        )}

        {!loading && !error && appointments.length === 0 && (
          <p className="text-gray-500">No appointments found.</p>
        )}

        {!loading && appointments.length > 0 && (
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-gray-100 text-gray-600">
                  <th className="p-3">ID</th>
                  <th className="p-3">Patient Name</th>
                  <th className="p-3">Date</th>
                  <th className="p-3">Time</th>
                  <th className="p-3">Reason</th>
                  <th className="p-3">Status</th>
                  <th className="p-3">Update Status</th>
                </tr>
              </thead>

              <tbody>
                {appointments.map((appointment) => (
                  <tr key={appointment.id} className="border-b">
                    <td className="p-3">{appointment.id}</td>

                    <td className="p-3">
                      {appointment.patient_name}
                    </td>

                    <td className="p-3">
                      {appointment.appointment_date}
                    </td>

                    <td className="p-3">
                      {appointment.appointment_time}
                    </td>

                    <td className="p-3">
                      {appointment.reason}
                    </td>

                    <td className="p-3">
                      <span className="bg-blue-100 text-blue-700 px-3 py-1 rounded-full text-sm">
                        {appointment.status}
                      </span>
                    </td>

                    <td className="p-3">
                      <div className="flex gap-2 items-center">

                        <select
                          value={selectedStatuses[appointment.id] || appointment.status}
                          onChange={(e) =>
                            setSelectedStatuses((previous) => ({
                              ...previous,
                              [appointment.id]: e.target.value,
                            }))
                          }
                          className="border rounded-lg p-2 text-sm"
                        >
                          <option value="Confirmed">Confirmed</option>
                          <option value="Completed">Completed</option>
                          <option value="Cancelled">Cancelled</option>
                        </select>

                        <button
                          onClick={() => handleStatusUpdate(appointment.id)}
                          disabled={
                            updatingId === appointment.id ||
                            selectedStatuses[appointment.id] === appointment.status
                          }
                          className="bg-blue-600 text-white px-3 py-2 rounded-lg text-sm hover:bg-blue-700 disabled:opacity-50"
                        >
                          {updatingId === appointment.id
                            ? "Updating..."
                            : "Update"}
                        </button>

                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

      </div>
    </div>
  );
}

export default DoctorDashboard;
