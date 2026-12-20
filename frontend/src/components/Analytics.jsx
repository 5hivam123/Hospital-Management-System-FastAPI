import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer
} from "recharts";

const patientData = [
  { month: "Jan", patients: 25 },
  { month: "Feb", patients: 38 },
  { month: "Mar", patients: 30 },
  { month: "Apr", patients: 48 },
  { month: "May", patients: 42 },
  { month: "Jun", patients: 65 },
  { month: "Jul", patients: 55 },
];

function Analytics() {
  return (
    <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">

      <div className="mb-6">
        <h3 className="text-lg font-bold text-gray-800">
          Patient Registration Overview
        </h3>

        <p className="text-sm text-gray-500">
          Monthly patient registration statistics
        </p>
      </div>

      <div className="w-full h-72">

        <ResponsiveContainer width="100%" height="100%">

          <BarChart data={patientData}>

            <CartesianGrid strokeDasharray="3 3" vertical={false} />

            <XAxis dataKey="month" axisLine={false} tickLine={false} />

            <YAxis axisLine={false} tickLine={false} />

            <Tooltip />

            <Bar
              dataKey="patients"
              fill="#2563eb"
              radius={[6, 6, 0, 0]}
              barSize={35}
            />

          </BarChart>

        </ResponsiveContainer>

      </div>

    </div>
  );
}

export default Analytics;