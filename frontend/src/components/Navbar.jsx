import { Search, Bell, ChevronDown } from "lucide-react";

function Navbar() {
  return (
    <header className="h-20 bg-white border-b border-gray-200 px-8 flex items-center justify-between">

      <div>
        <h2 className="text-2xl font-bold text-gray-800">
          Dashboard
        </h2>
        <p className="text-sm text-gray-500">
          Welcome back! Here's your hospital overview.
        </p>
      </div>

      <div className="flex items-center gap-5">

        <div className="flex items-center bg-gray-100 px-4 py-2 rounded-xl">
          <Search size={18} className="text-gray-400" />
          <input
            type="text"
            placeholder="Search..."
            className="bg-transparent outline-none px-2 w-36 text-sm"
          />
        </div>

        <button className="relative text-gray-600">
          <Bell size={22} />
          <span className="absolute -top-1 -right-1 bg-red-500 w-2 h-2 rounded-full"></span>
        </button>

        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-700 font-bold">
            A
          </div>

          <div>
            <p className="text-sm font-semibold text-gray-800">
              Admin
            </p>
            <p className="text-xs text-gray-500">
              Administrator
            </p>
          </div>

          <ChevronDown size={16} className="text-gray-500" />
        </div>

      </div>

    </header>
  );
}

export default Navbar;