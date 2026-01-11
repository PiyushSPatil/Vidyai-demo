import { Outlet, NavLink } from "react-router-dom";
import AppSidebar from "@/components/AppSidebar";

const MainLayout = () => {
  return (
    <div className="flex min-h-screen w-full bg-background">
      {/* Sidebar */}
      <AppSidebar />

      {/* Main content area */}
      <main className="flex-1 overflow-auto">
        <Outlet />
      </main>
    </div>
  );
};

export default MainLayout;
