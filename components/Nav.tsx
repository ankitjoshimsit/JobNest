"use client";

import { BellDot } from "lucide-react";
import { useRouter } from "next/navigation";
import { useSelector, useDispatch } from "react-redux";
import Link from "next/link";
import type { RootState } from "@/redux/store";
import { logout } from "@/redux/slices/authSlice";

const Nav = () => {
  const router = useRouter();
  const dispatch = useDispatch();

  const user = useSelector((state: RootState) => state.auth.user);
  const displayName = user?.name || user?.email || "";
  const initials = displayName
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");

  const handleLogout = () => {
    // Clear Redux state
    dispatch(logout());

    // Clear authentication cookie
    document.cookie = "auth=; path=/; max-age=0";

    // Go to login
    router.push("/login");
  };

  return (
    <div>
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
          
          <Link
            href={user ? `/dashboard/jobs/${encodeURIComponent(user.email)}` : "/login"}
            className="flex items-center gap-3"
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-600 to-violet-600 text-lg font-black text-white">
              J
            </span>

            <span className="text-lg font-black">
              JobNest
            </span>
          </Link>

          <div className="flex items-center gap-4 text-sm font-semibold text-slate-600">

            <button onClick={handleLogout}>
              Logout
            </button>

            <BellDot className="h-5 w-5" />

            <span className="hidden sm:block">
              {displayName}
            </span>

            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-blue-100 text-blue-700">
              {initials}
            </div>

          </div>
        </div>
      </header>
    </div>
  );
};

export default Nav;