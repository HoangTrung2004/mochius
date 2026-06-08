"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Boxes,
  ClipboardList,
  Home,
  Layers3,
  LogOut,
  Menu,
  PackageOpen,
  Receipt,
  Tags,
  Truck,
  Users
} from "lucide-react";
import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { apiClient } from "@/lib/api-client";
import { useAppStore } from "@/store/app-store";
import type { AuthUser } from "@/types/entities";

const navItems = [
  { href: "/dashboard", label: "Dashboard", icon: Home },
  { href: "/products", label: "Sản phẩm", icon: PackageOpen },
  { href: "/categories", label: "Danh mục", icon: Tags },
  { href: "/suppliers", label: "Nhà cung cấp", icon: Truck },
  { href: "/stock-imports", label: "Nhập kho", icon: Boxes },
  { href: "/orders", label: "Đơn hàng", icon: Receipt },
  { href: "/inventory", label: "Tồn kho", icon: Layers3 },
  { href: "/reports", label: "Báo cáo", icon: ClipboardList }
];

export function DashboardShell({
  user,
  children
}: Readonly<{
  user: AuthUser;
  children: React.ReactNode;
}>) {
  const pathname = usePathname();
  const router = useRouter();
  const { sidebarOpen, setUser, toggleSidebar } = useAppStore();

  useEffect(() => {
    setUser(user);
  }, [setUser, user]);

  async function logout() {
    await apiClient<boolean>("/api/auth/logout", { method: "POST" });
    setUser(null);
    router.push("/login");
    router.refresh();
  }

  return (
    <div className="min-h-screen bg-background">
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-30 hidden border-r bg-white transition-all md:block",
          sidebarOpen ? "w-64" : "w-20"
        )}
      >
        <div className="flex h-16 items-center gap-3 border-b px-4">
          <div className="flex h-9 w-9 items-center justify-center rounded-md bg-primary text-sm font-bold text-primary-foreground">
            M
          </div>
          {sidebarOpen ? <div className="font-semibold">MoChiUS</div> : null}
        </div>
        <nav className="space-y-1 p-3">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex h-10 items-center gap-3 rounded-md px-3 text-sm font-medium text-muted-foreground hover:bg-secondary hover:text-foreground",
                  active && "bg-primary text-primary-foreground hover:bg-primary hover:text-primary-foreground"
                )}
              >
                <Icon className="h-4 w-4 shrink-0" />
                {sidebarOpen ? <span>{item.label}</span> : null}
              </Link>
            );
          })}
        </nav>
      </aside>

      <div className={cn("transition-all", sidebarOpen ? "md:pl-64" : "md:pl-20")}>
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b bg-white/95 px-4 backdrop-blur">
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="icon" onClick={toggleSidebar} aria-label="Menu">
              <Menu className="h-4 w-4" />
            </Button>
            <div>
              <p className="text-sm font-semibold">Quản lý kho</p>
              <p className="text-xs text-muted-foreground">{user.name}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="hidden items-center gap-1 rounded-sm bg-secondary px-2 py-1 text-xs font-medium md:flex">
              <Users className="h-3 w-3" />
              {user.role}
            </span>
            <Button variant="outline" size="sm" onClick={logout}>
              <LogOut className="h-4 w-4" />
              Đăng xuất
            </Button>
          </div>
        </header>
        <main className="mx-auto w-full max-w-7xl p-4 md:p-6">{children}</main>
      </div>
    </div>
  );
}
