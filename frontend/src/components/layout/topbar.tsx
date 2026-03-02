"use client";

import { Bell, Plus, Search, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function Topbar() {
  return (
    <header className="flex h-16 items-center justify-between border-b border-gray-200 bg-white px-6">
      <div className="relative w-full max-w-md">
        <Search className="absolute left-3 top-3 h-4 w-4 text-gray-500" />
        <Input className="pl-9" placeholder="Global search trainings, vendors, invoices..." />
      </div>

      <div className="ml-4 flex items-center gap-2">
        <Button>
          <Plus className="mr-2 h-4 w-4" />
          Quick Create Training
        </Button>
        <Button variant="ghost" size="sm" aria-label="Notifications">
          <Bell className="h-5 w-5" />
        </Button>
        <Button variant="secondary" size="sm" aria-label="Profile Menu">
          <User className="h-4 w-4" />
        </Button>
      </div>
    </header>
  );
}