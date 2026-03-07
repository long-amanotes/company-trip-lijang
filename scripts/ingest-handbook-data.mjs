/**
 * Data Ingestion Script — Lijiang 2026 Handbook
 *
 * Run once with the correct Supabase service-role key:
 *   SUPABASE_URL=... SUPABASE_SERVICE_KEY=... node scripts/ingest-handbook-data.mjs
 *
 * NOTE (Phase 6 finding): The Google Docs URLs provided in the spec resolve to
 * the 2022 Ninh Binh teambuilding documents via Glean. Update the data arrays
 * below once the 2026 Lijiang documents are indexed or manually extracted.
 */

import { createClient } from "@supabase/supabase-js";

const SUPABASE_URL = process.env.SUPABASE_URL;
const SUPABASE_SERVICE_KEY = process.env.SUPABASE_SERVICE_KEY;

if (!SUPABASE_URL || !SUPABASE_SERVICE_KEY) {
  console.error("Missing SUPABASE_URL or SUPABASE_SERVICE_KEY env vars");
  process.exit(1);
}

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_KEY);

// ── Schedule Items (from Slide Handbook — update once 2026 doc is available) ──
const SCHEDULE_ITEMS = [
  { day_number: 1, title: "Arrival & Check-in", time_block: "afternoon", time_range: "14:00–17:00", location: "Lijiang Gucheng", sort_order: 1 },
  { day_number: 1, title: "Welcome Dinner", time_block: "evening", time_range: "18:30–21:00", location: "Resort Restaurant", sort_order: 2 },
  { day_number: 2, title: "Old Town Exploration", time_block: "morning", time_range: "08:00–12:00", location: "Lijiang Old Town (UNESCO)", sort_order: 1 },
  { day_number: 2, title: "Jade Dragon Snow Mountain", time_block: "afternoon", time_range: "13:00–17:00", location: "Jade Dragon Snow Mountain", sort_order: 2 },
  { day_number: 2, title: "Team Building Activities", time_block: "evening", time_range: "18:00–21:00", location: "Resort Grounds", sort_order: 3 },
  { day_number: 3, title: "Tiger Leaping Gorge Day Trip", time_block: "full-day", time_range: "07:30–17:00", location: "Tiger Leaping Gorge", sort_order: 1 },
  { day_number: 3, title: "Gala Dinner", time_block: "evening", time_range: "19:00–22:00", location: "Resort Ballroom", sort_order: 2 },
  { day_number: 4, title: "Baisha Ancient Town", time_block: "morning", time_range: "08:30–12:00", location: "Baisha Village", sort_order: 1 },
  { day_number: 4, title: "Free Afternoon", time_block: "afternoon", time_range: "13:00–17:00", location: "TBD", sort_order: 2 },
  { day_number: 4, title: "Farewell Dinner", time_block: "evening", time_range: "18:30–21:00", location: "Resort Restaurant", sort_order: 3 },
  { day_number: 5, title: "Check-out & Departure", time_block: "morning", time_range: "08:00–12:00", location: "Lijiang Airport (LJG)", sort_order: 1 },
];

// ── Content Blocks (rules & guidelines) ──────────────────────────────────────
const CONTENT_BLOCKS = [
  {
    section: "before-we-go",
    title: "Flight Process & Tickets",
    content: "Please arrive at the airport at least 90 minutes before departure. Your e-ticket will be sent to your registered email. Keep a printed copy as backup.",
    sort_order: 1,
  },
  {
    section: "before-we-go",
    title: "Baggage Allowance",
    content: "Each participant is entitled to 23kg checked baggage + 7kg carry-on. Do not pack prohibited items (liquids >100ml, sharp objects).",
    sort_order: 2,
  },
  {
    section: "before-we-go",
    title: "Health & Safety",
    content: "Lijiang sits at 2,400m altitude. Bring altitude sickness medication. Stay hydrated. Sunscreen is essential. Notify the organizer of any medical conditions.",
    sort_order: 3,
  },
  {
    section: "before-we-go",
    title: "Weather & Packing",
    content: "April weather: 10–18°C daytime, 5–8°C at night. Pack layers. Rain jacket recommended. Comfortable walking shoes required for Old Town and gorge.",
    sort_order: 4,
  },
  {
    section: "gala-dinner",
    title: "Gala Dinner",
    content: "The Gala Dinner is on Day 3 evening. Dress code: smart casual / semi-formal. All team awards will be presented during the dinner.",
    sort_order: 1,
  },
  {
    section: "dress-code",
    title: "Dress Code Guidelines",
    content: "Day activities: comfortable casual (sneakers, jeans, layers). Gala Dinner: smart casual or semi-formal — no flip-flops or activewear. Team uniform to be worn on designated team building day.",
    sort_order: 1,
  },
  {
    section: "resort-policy",
    title: "Resort Rules",
    content: "Please respect other guests. No loud music after 22:00. No outside food or beverages in the resort dining areas. Personal expenses (minibar, spa, room service) are self-funded.",
    sort_order: 1,
  },
];

async function ingestScheduleItems() {
  console.log("\n📅 Ingesting schedule items...");
  console.table(SCHEDULE_ITEMS.map((s) => ({ day: s.day_number, title: s.title, time: s.time_range, location: s.location })));

  const { error } = await supabase.from("schedule_items").upsert(SCHEDULE_ITEMS, { onConflict: "title,day_number" });
  if (error) throw new Error(`schedule_items: ${error.message}`);
  console.log(`✅ ${SCHEDULE_ITEMS.length} schedule items inserted`);
}

async function ingestContentBlocks() {
  console.log("\n📄 Ingesting content blocks...");
  console.table(CONTENT_BLOCKS.map((c) => ({ section: c.section, title: c.title })));

  const { error } = await supabase.from("content_blocks").upsert(CONTENT_BLOCKS, { onConflict: "section,title" });
  if (error) throw new Error(`content_blocks: ${error.message}`);
  console.log(`✅ ${CONTENT_BLOCKS.length} content blocks inserted`);
}

async function verifyIngestion() {
  console.log("\n🔍 Verification:");
  const { data: scheduleItems } = await supabase.from("schedule_items").select("id, day_number, title").order("day_number").order("sort_order");
  const { data: contentBlocks } = await supabase.from("content_blocks").select("id, section, title").order("section");
  console.log(`  schedule_items: ${scheduleItems?.length ?? 0} rows`);
  console.log(`  content_blocks: ${contentBlocks?.length ?? 0} rows`);
  console.log("\n✅ Ingestion complete. Sanity check:");
  console.table(scheduleItems?.map((s) => ({ day: s.day_number, title: s.title })));
  console.table(contentBlocks?.map((c) => ({ section: c.section, title: c.title })));
}

(async () => {
  try {
    await ingestScheduleItems();
    await ingestContentBlocks();
    await verifyIngestion();
  } catch (err) {
    console.error("❌ Ingestion failed:", err.message);
    process.exit(1);
  }
})();
