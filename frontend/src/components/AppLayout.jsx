import React from "react";
import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import { Car, ClipboardList, LayoutDashboard, LogOut, Users } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import Button from "./Button";

export default function AppLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const adminLinks = [
    { to: "/admin", label: "Overview", icon: LayoutDashboard },
    { to: "/admin/vehicles", label: "Vehicles", icon: Car },
    { to: "/admin/customers", label: "Customers", icon: Users },
    { to: "/admin/rentals", label: "Rentals", icon: ClipboardList }
  ];

  const customerLinks = [
    { to: "/customer", label: "Vehicles", icon: Car },
    { to: "/customer/rentals", label: "My Rentals", icon: ClipboardList }
  ];

  const links = user?.role === "admin" ? adminLinks : customerLinks;

  async function handleLogout() {
    await logout();
    navigate("/login");
  }

  return (
    <div className="min-h-screen bg-neutral-100">
      <header className="border-b border-neutral-200 bg-white">
        <div className="container-page flex min-h-16 flex-col gap-3 py-3 md:flex-row md:items-center md:justify-between">
          <Link to="/" className="flex items-center gap-2 text-lg text-neutral-900">
            <span className="grid h-9 w-9 place-items-center rounded bg-neutral-900 text-white">V</span>
            <span>VRS</span>
          </Link>

          <nav className="flex flex-wrap items-center gap-2">
            {links.map((link) => {
              const Icon = link.icon;

              return (
                <NavLink
                  key={link.to}
                  to={link.to}
                  end
                  className={({ isActive }) =>
                    `flex items-center gap-2 rounded px-3 py-2 text-sm ${
                      isActive ? "bg-neutral-900 text-white" : "text-neutral-600 hover:bg-neutral-100"
                    }`
                  }
                >
                  <Icon size={15} />
                  {link.label}
                </NavLink>
              );
            })}
          </nav>

          <div className="flex items-center gap-3">
            <span className="text-sm text-neutral-500">{user?.username}</span>
            <Button variant="secondary" onClick={handleLogout}>
              <span className="flex items-center gap-2">
                <LogOut size={15} />
                Logout
              </span>
            </Button>
          </div>
        </div>
      </header>

      <main className="container-page py-8">
        <Outlet />
      </main>
    </div>
  );
}
