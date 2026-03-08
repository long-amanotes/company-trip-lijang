# Lijiang 2026 – Data Ingestion Mapping Spec

## Real data from Glean MCP (retrieved March 2026)

The following was retrieved from Glean **search** (type: spreadsheet) and **read_document** for the Lijiang 2026 INFO DECK. Use it to align the mapping below with the live sheet.

**Spreadsheet:** [2026 $5M Trip - INFO DECK](https://docs.google.com/spreadsheets/d/1G0afiYeBg9XaSPR4o3YAF2kRZIVJc3PDN6n9qepHUX0)  
**Tabs (from Glean):**

| Tab name        | URL gid     | Content |
|-----------------|-------------|---------|
| GENERAL INFO    | gid=0       | Trip dates, cost, eligibility, deadlines, **participant table** |
| CALENDAR        | gid=160098891 | Calendar view |
| PARTICIPANT LIST | gid=285453353 | Participant rows (see below) |

**Participant list columns (from Glean snippet):**

- `# Employee Name`
- `Start Date`
- `Department`
- `Division`
- `Primary Email`
- `RSVP` (values: YES, NO)
- `DOCUMENT SUBMIT` (values: SUBMITTED, empty)

Sample rows: names (e.g. Nguyễn Hạnh Trâm, Trần Bảo Sơn), emails (e.g. tram.nh@amanotes.com, son.tb@amanotes.com), RSVP YES/NO, DOCUMENT SUBMIT SUBMITTED. A +1 row format: "Đặng Toàn Phát, Người thân nhân viên, diep.tth@amanotes.com, Male, SUBMITTED". Column for flight/room/bus was not visible in the snippet (may be in a later column or another tab).

**Flights (from INFO DECK – GENERAL INFO):**

- **Outbound:** SGN → HPH – Flight **VJ272**, 06:00 – 08:10; HPH → LJG – Flight **8L876**, 13:20 – 16:10 (transit Hai Phong).
- **Return:** LJG → HPH – Flight **8L875**, 11:30 – 12:20; HPH → SGN – Flight **VJ277**, 16:35 – 18:35.

**Schedule (from INFO DECK):** Day 1 (14-Apr) arrival + dinner; Day 2–3 activities; Day 4 freeday with optional tours; Day 5 (18-Apr) breakfast + departure.

Glean **read_document** returned a large payload (full sheet content); **chat** could not resolve exact PARTICIPANT LIST column headers for flight/room/bus. Confirm those column names from a direct export of the sheet.

---

## Source Documents

| Document | URL | Tab / gid | Purpose |
|----------|-----|-----------|---------|
| Lijiang 2026 Info deck & Participant list | [Spreadsheet](https://docs.google.com/spreadsheets/d/1G0afiYeBg9XaSPR4o3YAF2kRZIVJc3PDN6n9qepHUX0/edit) | gid=0 (Info deck), gid=285453353 (PARTICIPANT LIST) | Flights, allocations, passport/visa status |
| Form – Lock flight & visa | [Form](https://forms.gle/CQvWQWfnZPtYWbt18) | — | Passport & CCCD/ID; responses may feed spreadsheet |
| 2022 template (structure only) | [POWER OF UNITY](https://docs.google.com/spreadsheets/d/1mzEV9zVcOn0d3LBg1jFk-Z_VBYXpcVi_5JhOP2bj_SM/edit) | — | Column-structure reference only; **do not import 2022 data** |

## User Matching

- Match participants to `profiles.id` by **email**: `participant_list.email` = `profiles.email`.
- Profiles are created on first Auth0 login. Run ingestion **after** SSO sync or seed profiles.
- If no profile exists for an email, skip the row or document for manual follow-up.

---

## Sheet → DB Mapping

### flights

From Glean: outbound legs **VJ272** (SGN→HPH), **8L876** (HPH→LJG); return **8L875** (LJG→HPH), **VJ277** (HPH→SGN). Create one row per leg (or one per logical “outbound”/“return” group) as your app expects.

| Sheet / Tab | Sheet Column | DB Column | Example (from Glean) |
|-------------|--------------|-----------|----------------------|
| Info deck / Flight text | Flight number | `code` | "VJ272", "8L876", "8L875", "VJ277" |
| | Origin airport | `origin_airport` | "SGN", "HPH", "LJG" |
| | Destination airport | `destination_airport` | "HPH", "LJG", "SGN" |
| | Departure date/time | `departure_time` | 2026-04-14 06:00+07 (VJ272), 13:20+08 (8L876) |
| | Arrival date/time | `arrival_time` | 08:10+08 (VJ272), 16:10+08 (8L876) |
| | Airline | `airline` | From sheet or infer (e.g. VietJet, Lucky Air) |
| | Direction | `direction` | "departure" or "return" |
| | Notes | `notes` | e.g. "Transit Hai Phong" |

One row per unique flight. Resolve `outbound_flight_id` / `return_flight_id` in allocations by matching flight code or route.

---

### user_allocations

| Sheet / Tab | Sheet Column | DB Column | Example (from Glean) |
|-------------|--------------|-----------|----------------------|
| PARTICIPANT LIST | Primary Email | → `user_id` (lookup `profiles.id` by email) | "son.tb@amanotes.com" |
| | Outbound flight (column TBD from export) | `outbound_flight_id` | UUID from `flights` (e.g. VJ272+8L876) |
| | Return flight (column TBD from export) | `return_flight_id` | UUID from `flights` (e.g. 8L875+VJ277) |
| | Room number (column TBD from export) | `hotel_room_number` | "302" |
| | Bus assignment (column TBD from export) | `bus_number` | "Bus 01" |

One row per participant. Insert only when `profiles.id` exists for that email. Flight/room/bus columns were not in the Glean snippet; confirm names from a sheet export.

---

### user_submissions

| Sheet / Tab | Sheet Column | DB Column | Example (from Glean) |
|-------------|--------------|-----------|----------------------|
| PARTICIPANT LIST / Form responses | Primary Email | → `user_id` (lookup `profiles.id` by email) | "tram.nh@amanotes.com" |
| | DOCUMENT SUBMIT | `passport_status` or `required_documents_status` | "SUBMITTED" or blank |
| | Passport status / Group A (from Slack) | `passport_status` | "ready" / "in progress" |
| | Visa status | `visa_status` | "submitted" or "pending" |
| | Dietary / special requests | `dietary_notes` | "Vegetarian, no nuts" |
| | Notes | `notes` | Free text |

---

## CSV Layout for Bulk Import

### flights.csv

```csv
code,direction,origin_airport,destination_airport,airline,departure_time,arrival_time,notes
VN1889,departure,SGN,LJG,Vietnam Airlines,2026-04-14T07:35:00+07:00,2026-04-14T12:10:00+08:00,Group check-in counter opens 05:30
VN1890,return,LJG,SGN,Vietnam Airlines,2026-04-18T14:15:00+08:00,2026-04-18T18:40:00+07:00,Return transfer departs hotel 10:30
```

### user_allocations.csv (requires profiles to exist)

```csv
email,outbound_flight_code,return_flight_code,hotel_room_number,bus_number
user@amanotes.com,VN1889,VN1890,302,Bus 01
```

Use a script to resolve `email` → `profiles.id` and flight codes → `flights.id` before INSERT.

### user_submissions.csv

```csv
email,passport_status,visa_status,required_documents_status,dietary_notes,notes
user@amanotes.com,ready,submitted,,Vegetarian,
```

---

## Optional SQL Seed Pattern

```sql
-- 1. Insert flights (if not exists)
insert into public.flights (code, direction, origin_airport, destination_airport, airline, departure_time, arrival_time, notes)
values (...)
on conflict (code) do nothing;

-- 2. Insert user_allocations (keyed by email)
insert into public.user_allocations (user_id, outbound_flight_id, return_flight_id, bus_number, hotel_room_number)
select p.id, f_out.id, f_ret.id, $bus_number, $hotel_room_number
from public.profiles p
cross join lateral (select id from public.flights where code = $outbound_code limit 1) f_out
cross join lateral (select id from public.flights where code = $return_code limit 1) f_ret
where p.email = $email
on conflict (user_id) do update set ...;
```

Run after profiles exist. Validate column names against the actual Lijiang 2026 sheet export before finalizing.
