export type { Database, Tables, TablesInsert, TablesUpdate, Enums, Json } from "./database.types";
export { Constants } from "./database.types";

import type { Tables } from "./database.types";

// Convenience domain types derived from the DB schema
export type UserAllocation = Tables<"user_allocations">;
export type UserSubmission = Tables<"user_submissions">;
export type PageView = Tables<"page_views">;
export type ScheduleItem = Tables<"schedule_items">;
export type ContentBlock = Tables<"content_blocks">;
export type Flight = Tables<"flights">;
export type Profile = Tables<"profiles">;
export type Announcement = Tables<"announcements">;
export type UserRole = Tables<"user_roles">;
