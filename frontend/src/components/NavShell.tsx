"use client";

import { usePathname } from "next/navigation";
import NavBar from "@/components/NavBar";

export default function NavShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const hideNav = pathname === "/login" || pathname === "/signup";
  return (
    <>
      {!hideNav && <NavBar />}
      {children}
    </>
  );
}
