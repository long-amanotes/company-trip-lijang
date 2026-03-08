# Lijiang 2026 – Data Ingestion Mapping Spec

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

| Sheet / Tab | Sheet Column | DB Column | Example |
|-------------|--------------|-----------|---------|
| Info deck / Flight options | Flight number | `code` | "VN1889" |
| | Origin airport | `origin_airport` | "SGN" |
| | Destination airport | `destination_airport` | "LJG" |
| | Departure date/time | `departure_time` | "2026-04-14T07:35:00+07:00" |
| | Arrival date/time | `arrival_time` | "2026-04-14T12:10:00+08:00" |
| | Airline | `airline` | "Vietnam Airlines" |
| | Direction | `direction` | "departure" or "return" |
| | Notes | `notes` | "Group check-in counter opens 05:30" |

One row per unique flight. Resolve `outbound_flight_id` / `return_flight_id` in allocations by matching flight code or route.

---

### user_allocations

| Sheet / Tab | Sheet Column | DB Column | Example |
|-------------|--------------|-----------|---------|
| PARTICIPANT LIST | Email | → `user_id` (lookup `profiles.id` by email) | "user@amanotes.com" |
| | DEPARTURE HCMC – HA NOI / Kunming / Lijiang (or similar) | `outbound_flight_id` | UUID from `flights` by code |
| | DEPARTURE Lijiang – HCMC (or similar) | `return_flight_id` | UUID from `flights` by code |
| | ROOM NO. / Room number | `hotel_room_number` | "302" |
| | BUS DAY 1 / BUS DAY 3 / Bus number | `bus_number` | "Bus 01" |

One row per participant. Insert only when `profiles.id` exists for that email.

---

### user_submissions

| Sheet / Tab | Sheet Column | DB Column | Example |
|-------------|--------------|-----------|---------|
| PARTICIPANT LIST / Form responses | Email | → `user_id` (lookup `profiles.id` by email) | "user@amanotes.com" |
| | Passport status / Group A / "Passport ready" | `passport_status` | "ready" or "in progress" |
| | Visa status | `visa_status` | "submitted" or "pending" |
| | Required documents status | `required_documents_status` | (existing column) |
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
