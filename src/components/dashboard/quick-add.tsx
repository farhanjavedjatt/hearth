"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";

export function QuickAddButton() {
  return (
    <Link href="/transactions/new">
      <Button size="icon" className="sm:w-auto sm:px-4 sm:h-10">
        <Plus className="h-4 w-4" />
        <span className="hidden sm:inline">Add Transaction</span>
      </Button>
    </Link>
  );
}
