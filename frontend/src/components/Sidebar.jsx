
import {
  LayoutDashboard,
  Users,
  Stethoscope,
  CalendarDays,
  Settings,
  LogOut,
  Activity
} from "lucide-react";

import { NavLink } from "react-router-dom";

function Sidebar() {

  const menuItems = [
    {
      name: "Dashboard",
      path: "/",
      icon: LayoutDashboard
    },
    {
      name: "Patients",
      path: "/patients",
      icon: Users
    },
    {
      name: "Doctors",
      path: "/doctors",
      icon: Stethoscope
    },
    {
      name: "Appointments",
      path: "/appointments",
      icon: CalendarDays
    }
  ];

  return (
    <aside className="w-64 min-h-screen bg-white border-r border-gray-200 p-5 flex flex-col">

      {/* Logo */}
      <div className="flex items-center gap-3 mb-10">
        <div className="bg-blue-600 p-2 rounded-xl">
          <Activity className="text-white" size={25} />
        </div>

        <div>
          <h1 className="text-xl font-bold text-gray-800">
            MediCare
          </h1>

          <p className="text-xs text-gray-500">
            Hospital Management
          </p>
        </div>
      </div>

      <p className="text-xs font-semibold text-gray-400 mb-4">
        MAIN MENU
      </p>

      {/* Navigation */}
      <nav className="space-y-2">

        {menuItems.map((item) => {

          const Icon = item.icon;

          return (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === "/"}
              className={({ isActive }) =>
                `flex items-center gap-3 p-3 rounded-xl font-medium transition ${
                  isActive
                    ? "bg-blue-50 text-blue-600"
                    : "text-gray-600 hover:bg-gray-100"
                }`
              }
            >
              <Icon size={20} />
              {item.name}
            </NavLink>
          );

        })}

      </nav>

      {/* Bottom Menu */}
      <div className="mt-auto space-y-2">

        <NavLink
          to="/settings"
          className="flex items-center gap-3 text-gray-600 p-3 rounded-xl hover:bg-gray-100"
        >
          <Settings size={20} />
          Settings
        </NavLink>

        <button
          type="button"
          onClick={() => alert("Logout functionality will be added later.")}
          className="w-full flex items-center gap-3 text-red-500 p-3 rounded-xl hover:bg-red-50"
        >
          <LogOut size={20} />
          Logout
        </button>

      </div>

    </aside>
  );
}

export default Sidebar;
