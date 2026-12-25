
import { useEffect, useState } from "react";
import api from "../Services/api";
import { CalendarDays } from "lucide-react";

function RecentAppointments() {
  const [appointments, setAppointments] = useState([]);
  const [patients, setPatients] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchRecentAppointments = async () => {
      try {
        const [
          appointmentResponse,
          patientResponse,
          doctorResponse
        ] = await Promise.all([
          api.get("/appointments/"),
          api.get("/patients/"),
          api.get("/doctors/")
        ]);

        setAppointments(
          [...appointmentResponse.data]
            .sort((a, b) => {
              const dateA = `${a.appointment_date}T${a.appointment_time}`;
              const dateB = `${b.appointment_date}T${b.appointment_time}`;
              return dateB.localeCompare(dateA);
            })
            .slice(0, 5)
        );

        setPatients(patientResponse.data);
        setDoctors(doctorResponse.data);

      } catch (error) {
        console.error("Recent Appointments Error:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchRecentAppointments();
  }, []);

  const getPatientName = (id) =>
    patients.find((p) => p.id === id)?.name || `Patient #${id}`;

  const getDoctorName = (id) =>
    doctors.find((d) => d.id === id)?.name || `Doctor #${id}`;

  const getStatusStyle = (status) => {
    switch (status) {
      case "Confirmed":
        return "bg-green-100 text-green-700";
      case "Cancelled":
        return "bg-red-100 text-red-700";
      case "Completed":
        return "bg-blue-100 text-blue-700";
      default:
        return "bg-yellow-100 text-yellow-700";
    }
  };

  return (
    <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">

      <div className="flex items-center gap-3 mb-6">
        <div className="p-3 rounded-xl bg-purple-100 text-purple-600">
          <CalendarDays size={22} />
        </div>

        <div>
          <h3 className="text-lg font-bold text-gray-800">
            Recent Appointments
          </h3>
          <p className="text-sm text-gray-500">
            Latest 5 appointment records
          </p>
        </div>
      </div>

      {loading ? (
        <p className="text-gray-500 py-4">
          Loading appointments...
        </p>
      ) : appointments.length === 0 ? (
        <p className="text-gray-500 py-4">
          No appointments found.
        </p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[700px] text-left">

            <thead className="bg-gray-50 text-gray-600 text-sm">
              <tr>
                <th className="p-3">Patient</th>
                <th className="p-3">Doctor</th>
                <th className="p-3">Date</th>
                <th className="p-3">Time</th>
                <th className="p-3">Status</th>
              </tr>
            </thead>

            <tbody>
              {appointments.map((appointment) => (
                <tr
                  key={appointment.id}
                  className="border-t hover:bg-gray-50"
                >
                  <td className="p-3 font-medium text-gray-800">
                    {getPatientName(appointment.patient_id)}
                  </td>

                  <td className="p-3 text-gray-600">
                    {getDoctorName(appointment.doctor_id)}
                  </td>

                  <td className="p-3 text-gray-600">
                    {appointment.appointment_date}
                  </td>

                  <td className="p-3 text-gray-600">
                    {appointment.appointment_time.slice(0, 5)}
                  </td>

                  <td className="p-3">
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusStyle(appointment.status)}`}
                    >
                      {appointment.status}
                    </span>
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

export default RecentAppointments;
