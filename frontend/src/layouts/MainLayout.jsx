
import { Outlet } from "react-router-dom";
import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";

function MainLayout() {
  return (
    <div className="flex min-h-screen bg-gray-50">

      <Sidebar />

      <main className="flex-1 min-w-0">
        <Navbar />

        <div className="p-6 md:p-8">
          <Outlet />
        </div>
      </main>

    </div>
  );
}

export default MainLayout;
