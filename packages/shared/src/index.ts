// Supabase client (singleton)
export { supabase } from "./supabase/supabase";

// Database types
export type {
  Database,
  Tables,
  TablesInsert,
  TablesUpdate,
  Enums,
  Json,
  UserAllocation,
  UserSubmission,
  PageView,
  ScheduleItem,
  ContentBlock,
  Flight,
  Profile,
  Announcement,
  UserRole,
} from "./types/index";
export { Constants } from "./types/index";

// UI primitives
export { Button, buttonVariants } from "./ui/button";
export type { ButtonProps } from "./ui/button";
export { Input } from "./ui/input";
export type { InputProps } from "./ui/input";
export { Card, CardHeader, CardFooter, CardTitle, CardDescription, CardContent } from "./ui/card";

// Utilities
export * from "./utils/format";
export * from "./utils/constants";

// cn helper
export { cn } from "./lib/utils";
