
import { useEffect, useState } from "react";

import {
  Search,
  Users,
  Plus,
  X,
  Pencil,
  Trash2,
  UserRound
} from "lucide-react";

import api from "../Services/api";

const emptyForm = {
  name: "",
  age: "",
  gender: "",
  disease: ""
};

function Patients() {
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [editingPatient, setEditingPatient] = useState(null);

  const [formData, setFormData] = useState(emptyForm);

  // Fetch all patients
  const fetchPatients = async () => {
    try {
      const response = await api.get("/patients/");
      setPatients(response.data);
      setError("");
    } catch (error) {
      console.error("Patients API Error:", error);
      setError("Unable to load patients.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPatients();
  }, []);

  // Open Add Patient form
  const openAddForm = () => {
    setEditingPatient(null);
    setFormData(emptyForm);
    setShowForm(true);
  };

  // Open Edit Patient form
  const openEditForm = (patient) => {
    setEditingPatient(patient);

    setFormData({
      name: patient.name,
      age: String(patient.age),
      gender: patient.gender,
      disease: patient.disease
    });

    setShowForm(true);
  };

  // Add or Update Patient
  const handleSubmit = async (e) => {
    e.preventDefault();

    setSaving(true);
    setError("");

    const patientData = {
      ...formData,
      age: Number(formData.age)
    };

    try {
      if (editingPatient) {
        // Update existing patient
        const response = await api.put(
          `/patients/${editingPatient.id}`,
          patientData
        );

        setPatients((previousPatients) =>
          previousPatients.map((patient) =>
            patient.id === editingPatient.id
              ? response.data
              : patient
          )
        );

        alert("Patient updated successfully!");

      } else {
        // Add new patient
        const response = await api.post(
          "/patients/",
          patientData
        );

        setPatients((previousPatients) => [
          ...previousPatients,
          response.data
        ]);

        alert("Patient added successfully!");
      }

      setFormData(emptyForm);
      setEditingPatient(null);
      setShowForm(false);

    } catch (error) {
      console.error("Patient Save Error:", error);

      alert(
        error.response?.data?.detail ||
        "Unable to save patient details."
      );

    } finally {
      setSaving(false);
    }
  };

  // Delete Patient
  const handleDeletePatient = async (patientId) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this patient?"
    );

    if (!confirmDelete) return;

    try {
      await api.delete(`/patients/${patientId}`);

      setPatients((previousPatients) =>
        previousPatients.filter(
          (patient) => patient.id !== patientId
        )
      );

      alert("Patient deleted successfully!");

    } catch (error) {
      console.error("Delete Patient Error:", error);

      alert(
        error.response?.data?.detail ||
        "Unable to delete patient."
      );
    }
  };

  // Search patients
  const filteredPatients = patients.filter((patient) =>
    `${patient.name} ${patient.disease} ${patient.gender}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  return (
    <div>

      {/* Page Heading */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">

        <div>
          <h1 className="text-2xl font-bold text-gray-800">
            Patients Management
          </h1>

          <p className="text-gray-500 mt-2">
            Manage your hospital patients.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">

          <div className="bg-blue-50 text-blue-600 px-4 py-3 rounded-xl">
            <Users size={20} className="inline mr-2" />
            Total Patients: {patients.length}
          </div>

          <button
            onClick={openAddForm}
            className="flex items-center gap-2 bg-blue-600 text-white px-5 py-3 rounded-xl hover:bg-blue-700"
          >
            <Plus size={20} />
            Add Patient
          </button>

        </div>
      </div>

      {/* Search */}
      <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm mb-6">

        <div className="flex items-center gap-3 bg-gray-50 px-4 py-3 rounded-lg">

          <Search size={20} className="text-gray-400" />

          <input
            type="text"
            placeholder="Search patient by name, disease or gender..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-transparent outline-none text-sm"
          />

        </div>
      </div>

      {/* Patients List */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">

        <h2 className="text-lg font-bold text-gray-800 mb-5">
          All Patients
        </h2>

        {loading ? (

          <p className="text-gray-500 py-6">
            Loading patients...
          </p>

        ) : error ? (

          <p className="text-red-500 py-6">
            {error}
          </p>

        ) : filteredPatients.length === 0 ? (

          <div className="text-center py-12">

            <UserRound
              size={40}
              className="mx-auto text-gray-300 mb-3"
            />

            <p className="text-gray-600 font-medium">
              {search
                ? "No matching patients found."
                : "No patients registered yet."}
            </p>

            <p className="text-sm text-gray-400 mt-2">
              Patients will appear here after registration.
            </p>

          </div>

        ) : (

          <div className="overflow-x-auto">

            <table className="w-full text-left">

              <thead>
                <tr className="border-b text-sm text-gray-500">
                  <th className="py-4 pr-4">ID</th>
                  <th className="py-4 pr-4">Patient Name</th>
                  <th className="py-4 pr-4">Age</th>
                  <th className="py-4 pr-4">Gender</th>
                  <th className="py-4 pr-4">Disease</th>
                  <th className="py-4">Action</th>
                </tr>
              </thead>

              <tbody>

                {filteredPatients.map((patient) => (

                  <tr
                    key={patient.id}
                    className="border-b border-gray-50 text-sm text-gray-700 hover:bg-gray-50"
                  >

                    <td className="py-4 pr-4">
                      #{patient.id}
                    </td>

                    <td className="py-4 pr-4 font-semibold text-gray-800">
                      {patient.name}
                    </td>

                    <td className="py-4 pr-4">
                      {patient.age}
                    </td>

                    <td className="py-4 pr-4">
                      {patient.gender}
                    </td>

                    <td className="py-4 pr-4">
                      {patient.disease}
                    </td>

                    <td className="py-4">

                      <div className="flex items-center gap-3">

                        {/* Edit Button */}
                        <button
                          onClick={() => openEditForm(patient)}
                          className="flex items-center gap-1 text-blue-600 hover:text-blue-800 font-medium"
                        >
                          <Pencil size={16} />
                          Edit
                        </button>

                        {/* Delete Button */}
                        <button
                          onClick={() =>
                            handleDeletePatient(patient.id)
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

      {/* Add / Edit Patient Modal */}
      {showForm && (

        <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-50">

          <div className="bg-white rounded-2xl p-6 w-full max-w-lg max-h-[90vh] overflow-y-auto">

            <div className="flex items-center justify-between mb-6">

              <h2 className="text-xl font-bold text-gray-800">
                {editingPatient
                  ? "Edit Patient"
                  : "Add New Patient"}
              </h2>

              <button
                type="button"
                onClick={() => {
                  setShowForm(false);
                  setEditingPatient(null);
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

              {/* Patient Name */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Patient Name
                </label>

                <input
                  type="text"
                  required
                  minLength={2}
                  maxLength={100}
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      name: e.target.value
                    })
                  }
                  className="w-full border border-gray-200 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              {/* Age */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Age
                </label>

                <input
                  type="number"
                  required
                  min="1"
                  max="120"
                  value={formData.age}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      age: e.target.value
                    })
                  }
                  className="w-full border border-gray-200 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              {/* Gender */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Gender
                </label>

                <select
                  required
                  value={formData.gender}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      gender: e.target.value
                    })
                  }
                  className="w-full border border-gray-200 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">Select Gender</option>
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              {/* Disease */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Disease
                </label>

                <input
                  type="text"
                  required
                  maxLength={150}
                  value={formData.disease}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      disease: e.target.value
                    })
                  }
                  className="w-full border border-gray-200 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <button
                type="submit"
                disabled={saving}
                className="w-full bg-blue-600 text-white py-3 rounded-xl hover:bg-blue-700 disabled:opacity-50"
              >
                {saving
                  ? "Saving..."
                  : editingPatient
                    ? "Update Patient"
                    : "Save Patient"}
              </button>

            </form>

          </div>

        </div>

      )}

    </div>
  );
}

export default Patients;
