import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Badge } from "@/components/ui/badge";
import { Bell, Heart, Calendar, Users, Check, X } from "lucide-react";
import { cn } from "@/lib/utils";

interface Notification {
  id: string;
  type: "like" | "event" | "adoption" | "follow";
  title: string;
  message: string;
  time: string;
  read: boolean;
}

const mockNotifications: Notification[] = [
  {
    id: "1",
    type: "like",
    title: "New Like!",
    message: "Sarah liked your post about golden retriever training tips",
    time: "2 minutes ago",
    read: false
  },
  {
    id: "2", 
    type: "event",
    title: "Event Joined!",
    message: "You successfully joined 'Dog Park Meetup'",
    time: "1 hour ago",
    read: false
  },
  {
    id: "3",
    type: "adoption", 
    title: "Adoption Request",
    message: "Someone is interested in adopting Luna",
    time: "3 hours ago",
    read: true
  },
  {
    id: "4",
    type: "follow",
    title: "New Follower",
    message: "John started following your profile",
    time: "1 day ago",
    read: false
  }
];

export default function NotificationsPopover() {
  return null;
}
