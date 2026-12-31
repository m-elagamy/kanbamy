"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, ListTodo } from "lucide-react";
import {
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";

const navigationItems = [
  {
    key: "overview",
    label: "Overview",
    href: "/demo/overview",
    icon: LayoutDashboard,
  },
  {
    key: "tasks",
    label: "Tasks",
    href: "/demo/tasks",
    icon: ListTodo,
  },
] as const;

function DemoGatedNavigationContent({
  pathname,
}: {
  pathname: string | null;
}) {
  return (
    <SidebarGroup>
      <SidebarGroupLabel className="uppercase">Workspace</SidebarGroupLabel>
      <SidebarGroupContent>
        <SidebarMenu>
          {navigationItems.map((item) => {
            const Icon = item.icon;

            return (
              <SidebarMenuItem key={item.key}>
                <SidebarMenuButton
                  tooltip={item.label}
                  isActive={pathname === item.href}
                  asChild
                >
                  <Link href={item.href}>
                    <Icon />
                    <span>{item.label}</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
            );
          })}
        </SidebarMenu>
      </SidebarGroupContent>
    </SidebarGroup>
  );
}

export function DemoGatedNavigationFallback() {
  return <DemoGatedNavigationContent pathname={null} />;
}

export default function DemoGatedNavigation() {
  const pathname = usePathname();
  return <DemoGatedNavigationContent pathname={pathname} />;
}
