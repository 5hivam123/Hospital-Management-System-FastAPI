
import { useEffect, useState } from "react";
import { Eye } from "lucide-react";
import api from "../Services/api";

function RecentPatients() {

  // Store patient records
  const [patients, setPatients] = useState([]);

  // Store loading status
  const [loading, setLoading] = useState(true);

  // Store API errors
  const [error, setError] = useState("");

  // Fetch patients when component loads
  useEffect(() => {

    const fetchPatients = async () => {

      try {
        const response = await api.get("/patients/");

        setPatients(response.data);

      } catch (err) {

        console.error("Patient API Error:", err);

        setError("Unable to load patients.");

      } finally {

        setLoading(false);

      }
    };

    fetchPatients();

  }, []);

  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm mt-8 p-6">

      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-lg font-bold text-gray-800">
            Recent Patients
          </h3>

          <p className="text-sm text-gray-500 mt-1">
            Recently registered patients
          </p>
        </div>

        <span className="text-sm text-blue-600 font-semibold">
          {patients.length} Patients
        </span>
      </div>

      {loading ? (

        <p className="text-gray-500 py-6">
          Loading patients...
        </p>

      ) : error ? (

        <p className="text-red-500 py-6">
          {error}
        </p>

      ) : patients.length === 0 ? (

        <p className="text-gray-500 py-6">
          No patients found.
        </p>

      ) : (

        <div className="overflow-x-auto">
          <table className="w-full text-left">

            <thead>
              <tr className="border-b border-gray-100 text-sm text-gray-500">
                <th className="py-4 pr-4">Patient ID</th>
                <th className="py-4 pr-4">Name</th>
                <th className="py-4 pr-4">Age</th>
                <th className="py-4 pr-4">Gender</th>
                <th className="py-4 pr-4">Disease</th>
                <th className="py-4">Action</th>
              </tr>
            </thead>

            <tbody>
              {patients.map((patient) => (

                <tr
                  key={patient.id}
                  className="border-b border-gray-50 text-sm text-gray-700 hover:bg-gray-50"
                >

                  <td className="py-4 pr-4 font-medium">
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
                    <button
                      title="View patient"
                      className="text-blue-600 hover:text-blue-800"
                    >
                      <Eye size={18} />
                    </button>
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

export default RecentPatients;
