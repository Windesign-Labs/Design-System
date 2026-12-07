"use client";
// Adapted from BoardUI (MIT) — components/application/notification-center/notification-center-demo.tsx. See THIRD_PARTY_NOTICES.md.

import { CloudArrowDownIcon } from "../../icons/generated/cloud-arrow-down";
import { GitPullRequestIcon } from "../../icons/generated/git-pull-request";
import { ShieldCheckIcon } from "../../icons/generated/shield-check";
import { UserPlusIcon } from "../../icons/generated/user-plus";
import {
  NotificationCenter,
  type NotificationCenterItem,
} from "./notification-center";

const notifications: NotificationCenterItem[] = [
  {
    id: "mention-notes",
    category: "mentions",
    group: "Today",
    title: "Livia mentioned you",
    description: "Can you review the new empty state before we ship the dashboard?",
    timestamp: "2m",
    unread: true,
    avatar: { initials: "L", alt: "Livia Saris", color: "pink" },
    actions: [
      { id: "reply", label: "Reply", variant: "primary" },
      { id: "view", label: "View thread", variant: "secondary" },
    ],
  },
  {
    id: "backup-ready",
    category: "system",
    group: "Today",
    title: "Workspace backup is ready",
    description: "The July 23 backup finished successfully and is ready to download.",
    timestamp: "18m",
    unread: true,
    status: "success",
    icon: CloudArrowDownIcon,
    actions: [{ id: "download", label: "Download", variant: "secondary" }],
  },
  {
    id: "project-invite",
    category: "activity",
    group: "Today",
    title: "You joined Project Sea",
    description: "Maria added you as an editor. You now have access to all project files.",
    timestamp: "1h",
    unread: true,
    icon: UserPlusIcon,
    status: "information",
  },
  {
    id: "pull-request",
    category: "mentions",
    group: "Earlier this week",
    title: "Jaydon requested your review",
    description: "Pull request #284 updates the notification preferences flow.",
    timestamp: "Mon",
    avatar: { initials: "J", alt: "Jaydon Aminoff", color: "blue" },
    actions: [{ id: "review", label: "Review changes", variant: "secondary" }],
  },
  {
    id: "security-check",
    category: "system",
    group: "Earlier this week",
    title: "Security check completed",
    description: "No exposed credentials or vulnerable dependencies were found.",
    timestamp: "Sun",
    status: "success",
    icon: ShieldCheckIcon,
  },
  {
    id: "deploy-failed",
    category: "system",
    group: "Earlier this week",
    title: "Preview deployment failed",
    description: "The build stopped while validating the application routes.",
    timestamp: "Sat",
    unread: true,
    status: "error",
    icon: GitPullRequestIcon,
    actions: [
      { id: "retry", label: "Retry", variant: "primary" },
      { id: "logs", label: "View logs", variant: "secondary" },
    ],
  },
];

export function NotificationCenterDemo() {
  return <NotificationCenter notifications={notifications} />;
}
