import { format, formatDistanceToNow } from "date-fns";

export function formatDate(date: string | Date, pattern = "MMM d, yyyy") {
  return format(new Date(date), pattern);
}

export function formatDateTime(date: string | Date) {
  return format(new Date(date), "MMM d, yyyy HH:mm");
}

export function formatTime(date: string | Date) {
  return format(new Date(date), "HH:mm");
}

export function formatRelative(date: string | Date) {
  return formatDistanceToNow(new Date(date), { addSuffix: true });
}

export function formatFlightDateTime(date: string | Date) {
  return format(new Date(date), "EEE, MMM d · HH:mm");
}
