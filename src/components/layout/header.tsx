"use client";

import { usePathname } from "next/navigation";
import { getInitials } from "@/lib/utils";
import { Bell } from "lucide-react";
import { MobileNav } from "./mobile-nav";

const PAGE_TITLES: Record<string, string> = {
  "/dashboard": "Dashboard",
  "/transactions": "Transactions",
  "/transactions/new": "New Transaction",
  "/accounts": "Accounts",
  "/budgets": "Budgets & Goals",
  "/analytics": "Analytics",
  "/settings": "Settings",
};

interface HeaderProps {
  userName: string;
}

export function Header({ userName }: HeaderProps) {
  const pathname = usePathname();
  const title = PAGE_TITLES[pathname] ?? "Hearth";

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-border bg-card/80 backdrop-blur-md px-4 lg:px-8">
      <div className="flex items-center gap-3">
        <MobileNav />
        <h1 className="font-display text-xl font-semibold tracking-tight">
          {title}
        </h1>
      </div>

      <div className="flex items-center gap-3">
        <button className="relative flex items-center justify-center w-9 h-9 rounded-full text-muted-foreground hover:bg-muted transition-colors">
          <Bell className="h-[18px] w-[18px]" />
        </button>

        <div className="flex items-center justify-center w-9 h-9 rounded-full bg-primary text-primary-foreground text-xs font-bold">
          {getInitials(userName)}
        </div>
      </div>
    </header>
  );
}
