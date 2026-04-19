"use client"

import * as React from "react"
import { useState, useEffect } from "react"

import { NavMain } from "@/components/nav-main"
import { NavProjects } from "@/components/nav-projects"
import { NavUser } from "@/components/nav-user"
import { TeamSwitcher } from "@/components/team-switcher"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarRail,
} from "@/components/ui/sidebar"
import { GalleryVerticalEndIcon, AudioLinesIcon, TerminalIcon, TerminalSquareIcon, BotIcon, BookOpenIcon, Settings2Icon, FrameIcon, PieChartIcon, MapIcon, UsersIcon,  LayoutDashboardIcon } from "lucide-react"

const navMain = [
     {
      title: "Dashboard",
      url: "/dashboard",
      icon: (
        <LayoutDashboardIcon
        />
      ),
      isActive: true,
    },
    {
      title: "HR Management",
      url: "/dashboard/employees",
      icon: (
        <UsersIcon
        />
      ),
      isActive: false,
      items: [
        {
          title: "Employees",
          url: "/hr/employees",
        },
        {
          title: "Create Employee",
          url: "/hr/employees/new",
        }
      ],
    },
    {
      title: "Settings",
      url: "",
      icon: (
        <Settings2Icon
        />
      ),
      items: [
        {
          title: "Users",
          url: "/users",
        },
      ],
    },
  ]

const projects = [
    {
      name: "Design Engineering",
      url: "#",
      icon: (
        <FrameIcon
        />
      ),
    },
    {
      name: "Sales & Marketing",
      url: "#",
      icon: (
        <PieChartIcon
        />
      ),
    },
    {
      name: "Travel",
      url: "#",
      icon: (
        <MapIcon
        />
      ),
    },
  ]

const teams = [
    {
      name: "Cloudwave PVT Ltd",
      logo: (
        <GalleryVerticalEndIcon
        />
      ),
      plan: "Dev and Marketing",
    },
    {
      name: "Cloudwave Hosting",
      logo: (
        <AudioLinesIcon
        />
      ),
      plan: "Team Alpha",
    },
  ]

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  const [userData, setUserData] = useState({
    name: "User",
    email: "user@example.com",
    avatar: "/avatars/default.jpg",
  })

  useEffect(() => {
    const fetchUserData = async () => {
      try {
        const token = localStorage.getItem('token')
        if (!token) return

        const res = await fetch('/api/settings/profile', {
          headers: { Authorization: `Bearer ${token}` },
        })
        if (res.ok) {
          const data = await res.json()
          setUserData({
            name: data.username || "User",
            email: data.email || "user@example.com",
            avatar: "/avatars/default.jpg",
          })
        }
      } catch (error) {
        console.error('Error fetching user data:', error)
      }
    }
    fetchUserData()
  }, [])

  return (
    <Sidebar collapsible="icon" {...props}>
      <SidebarHeader>
        <TeamSwitcher teams={teams} />
      </SidebarHeader>
      <SidebarContent>
        <NavMain items={navMain} />
        {/* <NavProjects projects={projects} /> */}
      </SidebarContent>
      <SidebarFooter>
        <NavUser user={userData} />
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  )
}
