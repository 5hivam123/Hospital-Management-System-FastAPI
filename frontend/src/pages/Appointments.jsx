
import { useEffect, useState } from "react";
import api from "../services/api";

function Appointments() {
  const [appointments, setAppointments] = useState([]);
  const [patients, setPatients] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);

  const initialForm = {
    patient_id: "",
    doctor_id: "",
    appointment_date: "",
    appointment_time: "",
    reason: "",
    status: "Scheduled",
  };

  const [form, setForm] = useState(initialForm);

  const fetchData = async () => {
    try {
      setLoading(true);

      const [appointmentRes, patientRes, doctorRes] =
        await Promise.all([
          api.get("/appointments/"),
          api.get("/patients/"),
          api.get("/doctors/"),
        ]);

      setAppointments(appointmentRes.data);
      setPatients(patientRes.data);
      setDoctors(doctorRes.data);
    } catch (error) {
      console.error("Error loading data:", error);
      alert("Unable to load appointment data.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const payload = {
      ...form,
      patient_id: Number(form.patient_id),
      doctor_id: Number(form.doctor_id),
    };

    try {
      if (editingId) {
        await api.put(`/appointments/${editingId}`, payload);
        alert("Appointment updated successfully!");
      } else {
        await api.post("/appointments/", payload);
        alert("Appointment created successfully!");
      }

      setForm(initialForm);
      setEditingId(null);
      setShowForm(false);
      fetchData();
    } catch (error) {
      console.error("Error saving appointment:", error);
      alert(
        error.response?.data?.detail ||
        "Unable to save appointment."
      );
    }
  };

  const handleEdit = (appointment) => {
    setForm({
      patient_id: String(appointment.patient_id),
      doctor_id: String(appointment.doctor_id),
      appointment_date: appointment.appointment_date,
      appointment_time: appointment.appointment_time.slice(0, 5),
      reason: appointment.reason,
      status: appointment.status,
    });

    setEditingId(appointment.id);
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this appointment?")) {
      return;
    }

    try {
      await api.delete(`/appointments/${id}`);
      alert("Appointment deleted successfully!");
      fetchData();
    } catch (error) {
      console.error("Error deleting appointment:", error);
      alert("Unable to delete appointment.");
    }
  };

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
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">
            Appointments Management
          </h1>
          <p className="text-gray-500 mt-1">
            Manage hospital appointments here.
          </p>
        </div>

        <button
          onClick={() => {
            setForm(initialForm);
            setEditingId(null);
            setShowForm(!showForm);
          }}
          className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-lg"
        >
          {showForm ? "Close Form" : "+ Add Appointment"}
        </button>
      </div>

      {showForm && (
        <div className="bg-white p-6 rounded-xl shadow-sm border">
          <h2 className="text-lg font-semibold mb-5">
            {editingId ? "Edit Appointment" : "Add New Appointment"}
          </h2>

          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-2">
                Select Patient
              </label>
              <select
                name="patient_id"
                value={form.patient_id}
                onChange={handleChange}
                required
                className="w-full border rounded-lg p-3"
              >
                <option value="">Select Patient</option>
                {patients.map((patient) => (
                  <option key={patient.id} value={patient.id}>
                    {patient.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">
                Select Doctor
              </label>
              <select
                name="doctor_id"
                value={form.doctor_id}
                onChange={handleChange}
                required
                className="w-full border rounded-lg p-3"
              >
                <option value="">Select Doctor</option>
                {doctors.map((doctor) => (
                  <option key={doctor.id} value={doctor.id}>
                    {doctor.name} - {doctor.specialization}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">
                Appointment Date
              </label>
              <input
                type="date"
                name="appointment_date"
                value={form.appointment_date}
                onChange={handleChange}
                required
                className="w-full border rounded-lg p-3"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">
                Appointment Time
              </label>
              <input
                type="time"
                name="appointment_time"
                value={form.appointment_time}
                onChange={handleChange}
                required
                className="w-full border rounded-lg p-3"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">
                Reason
              </label>
              <input
                type="text"
                name="reason"
                value={form.reason}
                onChange={handleChange}
                placeholder="Enter appointment reason"
                required
                minLength={3}
                className="w-full border rounded-lg p-3"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">
                Status
              </label>
              <select
                name="status"
                value={form.status}
                onChange={handleChange}
                className="w-full border rounded-lg p-3"
              >
                <option value="Scheduled">Scheduled</option>
                <option value="Confirmed">Confirmed</option>
                <option value="Completed">Completed</option>
                <option value="Cancelled">Cancelled</option>
              </select>
            </div>

            <div className="md:col-span-2 flex gap-3">
              <button
                type="submit"
                className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg"
              >
                {editingId ? "Update Appointment" : "Save Appointment"}
              </button>

              <button
                type="button"
                onClick={() => {
                  setShowForm(false);
                  setEditingId(null);
                  setForm(initialForm);
                }}
                className="bg-gray-200 hover:bg-gray-300 px-6 py-3 rounded-lg"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="bg-white rounded-xl shadow-sm border overflow-x-auto">
        <div className="p-5 border-b">
          <h2 className="text-lg font-semibold text-gray-800">
            All Appointments ({appointments.length})
          </h2>
        </div>

        {loading ? (
          <p className="p-6 text-gray-500">Loading appointments...</p>
        ) : appointments.length === 0 ? (
          <p className="p-6 text-gray-500">
            No appointments found. Add your first appointment.
          </p>
        ) : (
          <table className="w-full text-left min-w-[850px]">
            <thead className="bg-gray-50 text-gray-600 text-sm">
              <tr>
                <th className="p-4">ID</th>
                <th className="p-4">Patient</th>
                <th className="p-4">Doctor</th>
                <th className="p-4">Date</th>
                <th className="p-4">Time</th>
                <th className="p-4">Status</th>
                <th className="p-4">Actions</th>
              </tr>
            </thead>

            <tbody>
              {appointments.map((appointment) => (
                <tr key={appointment.id} className="border-t hover:bg-gray-50">
                  <td className="p-4">{appointment.id}</td>
                  <td className="p-4">{getPatientName(appointment.patient_id)}</td>
                  <td className="p-4">{getDoctorName(appointment.doctor_id)}</td>
                  <td className="p-4">{appointment.appointment_date}</td>
                  <td className="p-4">{appointment.appointment_time.slice(0, 5)}</td>
                  <td className="p-4">
                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusStyle(appointment.status)}`}>
                      {appointment.status}
                    </span>
                  </td>
                  <td className="p-4">
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleEdit(appointment)}
                        className="bg-blue-100 text-blue-700 px-3 py-1.5 rounded-md"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleDelete(appointment.id)}
                        className="bg-red-100 text-red-700 px-3 py-1.5 rounded-md"
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

export default Appointments;
