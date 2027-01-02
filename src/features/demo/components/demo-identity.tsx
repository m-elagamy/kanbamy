"use client";

import Link from "next/link";
import { AUTH_ROUTES } from "@/lib/constants";
import {
  ArrowRight,
  ChevronsUpDown,
  Home,
  LogIn,
  UserPlus,
  UserRound,
} from "lucide-react";
import { ThemeSwitcher } from "@/components/layout/footer/theme-switcher";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";

export default function DemoIdentity() {
  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <SidebarMenuButton
              className="data-[state=open]:bg-sidebar-accent data-[state=open]:border-sidebar-accent border-sidebar-border data-[state=open]:text-sidebar-accent-foreground overflow-visible border group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:border-0"
              size="lg"
              tooltip="Guest"
            >
              <span className="relative block shrink-0">
                <Avatar className="h-8 w-8 rounded-lg ring-1 ring-border/70">
                  <AvatarFallback className="bg-muted text-foreground rounded-lg">
                    <UserRound className="size-4" aria-hidden="true" />
                  </AvatarFallback>
                </Avatar>
                <span
                  aria-hidden="true"
                  className="absolute right-0 bottom-0 flex size-3 items-center justify-center"
                >
                  <span className="border-background relative size-2.5 rounded-full border-2 bg-emerald-500" />
                </span>
              </span>
              <div className="grid min-w-0 flex-1 text-left text-sm leading-tight group-data-[collapsible=icon]:hidden">
                <span className="truncate font-semibold">Guest</span>
                <span className="text-muted-foreground truncate text-xs">
                  Demo workspace
                </span>
              </div>
              <ChevronsUpDown className="ml-auto size-4 shrink-0 group-data-[collapsible=icon]:hidden" />
            </SidebarMenuButton>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            className="w-(--radix-dropdown-menu-trigger-width) min-w-56 rounded-lg"
            align="start"
            sideOffset={6}
          >
            <DropdownMenuLabel className="text-popover-foreground p-0 font-normal">
              <div className="flex items-center gap-2.5 px-1.5 py-1.5 text-left text-sm">
                <Avatar className="h-8 w-8 shrink-0 rounded-lg ring-1 ring-border/70">
                  <AvatarFallback className="bg-muted text-foreground rounded-lg">
                    <UserRound className="size-4" aria-hidden="true" />
                  </AvatarFallback>
                </Avatar>
                <div className="grid min-w-0 flex-1 leading-tight">
                  <span className="truncate font-semibold">Guest</span>
                  <span className="text-muted-foreground truncate text-xs">
                    Demo workspace
                  </span>
                </div>
              </div>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuGroup>
              <DropdownMenuItem
                asChild
                className="focus:bg-primary/10 focus:text-primary font-medium"
              >
                <Link href={AUTH_ROUTES.SIGN_UP} className="text-primary">
                  <UserPlus className="text-primary" aria-hidden="true" />
                  <span>Create free account</span>
                  <ArrowRight
                    className="text-primary/70 ml-auto size-3.5 shrink-0"
                    aria-hidden="true"
                  />
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link href={AUTH_ROUTES.SIGN_IN}>
                  <LogIn aria-hidden="true" />
                  <span>Sign in</span>
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link href="/">
                  <Home aria-hidden="true" />
                  <span>Home page</span>
                </Link>
              </DropdownMenuItem>
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            <DropdownMenuGroup>
              <DropdownMenuLabel className="text-muted-foreground py-1 text-xs font-medium">
                Preferences
              </DropdownMenuLabel>
              <div className="flex items-center justify-between px-2 py-1.5 text-sm">
                Theme
                <ThemeSwitcher size="sm" />
              </div>
            </DropdownMenuGroup>
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarMenuItem>
    </SidebarMenu>
  );
}
