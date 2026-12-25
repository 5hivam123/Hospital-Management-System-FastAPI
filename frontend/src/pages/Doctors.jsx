
import { useEffect, useState } from "react";

import {
  Search,
  Stethoscope,
  Users,
  Plus,
  X,
  Pencil,
  Trash2
} from "lucide-react";

import api from "../Services/api";

const emptyForm = {
  name: "",
  specialization: "",
  qualification: "",
  experience: "",
  phone: "",
  email: ""
};

function Doctors() {
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [editingDoctor, setEditingDoctor] = useState(null);

  const [formData, setFormData] = useState(emptyForm);

  // Fetch all doctors
  const fetchDoctors = async () => {
    try {
      const response = await api.get("/doctors/");
      setDoctors(response.data);
      setError("");
    } catch (error) {
      console.error("Doctors API Error:", error);
      setError("Unable to load doctors.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDoctors();
  }, []);

  // Open Add Doctor form
  const openAddForm = () => {
    setEditingDoctor(null);
    setFormData(emptyForm);
    setShowForm(true);
  };

  // Open Edit Doctor form
  const openEditForm = (doctor) => {
    setEditingDoctor(doctor);

    setFormData({
      name: doctor.name,
      specialization: doctor.specialization,
      qualification: doctor.qualification,
      experience: String(doctor.experience),
      phone: doctor.phone,
      email: doctor.email
    });

    setShowForm(true);
  };

  // Add or Update Doctor
  const handleSubmit = async (e) => {
    e.preventDefault();

    setSaving(true);
    setError("");

    const doctorData = {
      ...formData,
      experience: Number(formData.experience)
    };

    try {
      if (editingDoctor) {
        // Update existing doctor
        const response = await api.put(
          `/doctors/${editingDoctor.id}`,
          doctorData
        );

        setDoctors((previousDoctors) =>
          previousDoctors.map((doctor) =>
            doctor.id === editingDoctor.id
              ? response.data
              : doctor
          )
        );

        alert("Doctor updated successfully!");

      } else {
        // Add new doctor
        const response = await api.post(
          "/doctors/",
          doctorData
        );

        setDoctors((previousDoctors) => [
          ...previousDoctors,
          response.data
        ]);

        alert("Doctor added successfully!");
      }

      setFormData(emptyForm);
      setEditingDoctor(null);
      setShowForm(false);

    } catch (error) {
      console.error("Doctor Save Error:", error);

      alert(
        error.response?.data?.detail ||
        "Unable to save doctor details."
      );

    } finally {
      setSaving(false);
    }
  };

  // Delete Doctor
  const handleDeleteDoctor = async (doctorId) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this doctor?"
    );

    if (!confirmDelete) return;

    try {
      await api.delete(`/doctors/${doctorId}`);

      setDoctors((previousDoctors) =>
        previousDoctors.filter(
          (doctor) => doctor.id !== doctorId
        )
      );

      alert("Doctor deleted successfully!");

    } catch (error) {
      console.error("Delete Doctor Error:", error);

      alert(
        error.response?.data?.detail ||
        "Unable to delete doctor."
      );
    }
  };

  // Search doctors
  const filteredDoctors = doctors.filter((doctor) =>
    `${doctor.name} ${doctor.specialization}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  return (
    <div>

      {/* Page Heading */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">

        <div>
          <h1 className="text-2xl font-bold text-gray-800">
            Doctors Management
          </h1>

          <p className="text-gray-500 mt-2">
            Manage your hospital doctors.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">

          <div className="bg-blue-50 text-blue-600 px-4 py-3 rounded-xl">
            <Users size={20} className="inline mr-2" />
            Total Doctors: {doctors.length}
          </div>

          <button
            onClick={openAddForm}
            className="flex items-center gap-2 bg-blue-600 text-white px-5 py-3 rounded-xl hover:bg-blue-700"
          >
            <Plus size={20} />
            Add Doctor
          </button>

        </div>
      </div>

      {/* Search */}
      <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm mb-6">

        <div className="flex items-center gap-3 bg-gray-50 px-4 py-3 rounded-lg">

          <Search size={20} className="text-gray-400" />

          <input
            type="text"
            placeholder="Search doctor by name or specialization..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-transparent outline-none text-sm"
          />

        </div>
      </div>

      {/* Doctors List */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">

        <h2 className="text-lg font-bold text-gray-800 mb-5">
          All Doctors
        </h2>

        {loading ? (

          <p className="text-gray-500 py-6">
            Loading doctors...
          </p>

        ) : error ? (

          <p className="text-red-500 py-6">
            {error}
          </p>

        ) : filteredDoctors.length === 0 ? (

          <div className="text-center py-12">

            <Stethoscope
              size={40}
              className="mx-auto text-gray-300 mb-3"
            />

            <p className="text-gray-600 font-medium">
              {search
                ? "No matching doctors found."
                : "No doctors registered yet."}
            </p>

            <p className="text-sm text-gray-400 mt-2">
              Doctors will appear here after registration.
            </p>

          </div>

        ) : (

          <div className="overflow-x-auto">

            <table className="w-full text-left">

              <thead>
                <tr className="border-b text-sm text-gray-500">
                  <th className="py-4 pr-4">ID</th>
                  <th className="py-4 pr-4">Doctor Name</th>
                  <th className="py-4 pr-4">Specialization</th>
                  <th className="py-4 pr-4">Qualification</th>
                  <th className="py-4 pr-4">Experience</th>
                  <th className="py-4 pr-4">Email</th>
                  <th className="py-4">Action</th>
                </tr>
              </thead>

              <tbody>

                {filteredDoctors.map((doctor) => (

                  <tr
                    key={doctor.id}
                    className="border-b border-gray-50 text-sm text-gray-700 hover:bg-gray-50"
                  >

                    <td className="py-4 pr-4">
                      #{doctor.id}
                    </td>

                    <td className="py-4 pr-4 font-semibold text-gray-800">
                      {doctor.name}
                    </td>

                    <td className="py-4 pr-4">
                      {doctor.specialization}
                    </td>

                    <td className="py-4 pr-4">
                      {doctor.qualification}
                    </td>

                    <td className="py-4 pr-4">
                      {doctor.experience} years
                    </td>

                    <td className="py-4 pr-4">
                      {doctor.email}
                    </td>

                    <td className="py-4">

                      <div className="flex items-center gap-3">

                        {/* Edit Button */}
                        <button
                          onClick={() => openEditForm(doctor)}
                          className="flex items-center gap-1 text-blue-600 hover:text-blue-800 font-medium"
                        >
                          <Pencil size={16} />
                          Edit
                        </button>

                        {/* Delete Button */}
                        <button
                          onClick={() =>
                            handleDeleteDoctor(doctor.id)
                          }
                          className="flex items-center gap-1 text-red-600 hover:text-red-800 font-medium"
                        >
                          <Trash2 size={16} />
                          Delete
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

      {/* Add / Edit Doctor Modal */}
      {showForm && (

        <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-50">

          <div className="bg-white rounded-2xl p-6 w-full max-w-lg max-h-[90vh] overflow-y-auto">

            <div className="flex items-center justify-between mb-6">

              <h2 className="text-xl font-bold text-gray-800">
                {editingDoctor
                  ? "Edit Doctor"
                  : "Add New Doctor"}
              </h2>

              <button
                type="button"
                onClick={() => {
                  setShowForm(false);
                  setEditingDoctor(null);
                  setFormData(emptyForm);
                }}
                className="text-gray-500 hover:text-red-500"
              >
                <X size={22} />
              </button>

            </div>

            <form
              onSubmit={handleSubmit}
              className="space-y-4"
            >

              {[
                {
                  name: "name",
                  label: "Doctor Name",
                  type: "text"
                },
                {
                  name: "specialization",
                  label: "Specialization",
                  type: "text"
                },
                {
                  name: "qualification",
                  label: "Qualification",
                  type: "text"
                },
                {
                  name: "experience",
                  label: "Experience (Years)",
                  type: "number"
                },
                {
                  name: "phone",
                  label: "Phone Number",
                  type: "tel"
                },
                {
                  name: "email",
                  label: "Email Address",
                  type: "email"
                }
              ].map((field) => (

                <div key={field.name}>

                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    {field.label}
                  </label>

                  <input
                    type={field.type}
                    required
                    min={
                      field.name === "experience"
                        ? 0
                        : undefined
                    }
                    max={
                      field.name === "experience"
                        ? 60
                        : undefined
                    }
                    value={formData[field.name]}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        [field.name]: e.target.value
                      })
                    }
                    className="w-full border border-gray-200 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
                  />

                </div>

              ))}

              <button
                type="submit"
                disabled={saving}
                className="w-full bg-blue-600 text-white py-3 rounded-xl hover:bg-blue-700 disabled:opacity-50"
              >
                {saving
                  ? "Saving..."
                  : editingDoctor
                    ? "Update Doctor"
                    : "Save Doctor"}
              </button>

            </form>

          </div>

        </div>

      )}

    </div>
  );
}

export default Doctors;
