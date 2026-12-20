import {
  LayoutDashboard,
  Users,
  Stethoscope,
  CalendarDays,
  Settings,
  LogOut,
  Activity
} from "lucide-react";

function Sidebar() {
  return (
    <aside className="w-64 min-h-screen bg-white border-r border-gray-200 p-5 flex flex-col">

      <div className="flex items-center gap-3 mb-10">
        <div className="bg-blue-600 p-2 rounded-xl">
          <Activity className="text-white" size={25} />
        </div>

        <div>
          <h1 className="text-xl font-bold text-gray-800">MediCare</h1>
          <p className="text-xs text-gray-500">Hospital Management</p>
        </div>
      </div>

      <p className="text-xs font-semibold text-gray-400 mb-4">
        MAIN MENU
      </p>

      <nav className="space-y-2">

        <a href="#" className="flex items-center gap-3 bg-blue-50 text-blue-600 p-3 rounded-xl font-medium">
          <LayoutDashboard size={20} />
          Dashboard
        </a>

        <a href="#" className="flex items-center gap-3 text-gray-600 hover:bg-gray-100 p-3 rounded-xl">
          <Users size={20} />
          Patients
        </a>

        <a href="#" className="flex items-center gap-3 text-gray-600 hover:bg-gray-100 p-3 rounded-xl">
          <Stethoscope size={20} />
          Doctors
        </a>

        <a href="#" className="flex items-center gap-3 text-gray-600 hover:bg-gray-100 p-3 rounded-xl">
          <CalendarDays size={20} />
          Appointments
        </a>

      </nav>

      <div className="mt-auto space-y-2">
        <a href="#" className="flex items-center gap-3 text-gray-600 p-3 rounded-xl hover:bg-gray-100">
          <Settings size={20} />
          Settings
        </a>

        <a href="#" className="flex items-center gap-3 text-red-500 p-3 rounded-xl hover:bg-red-50">
          <LogOut size={20} />
          Logout
        </a>
      </div>

    </aside>
  );
}

export default Sidebar;