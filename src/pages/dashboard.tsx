import { motion } from "framer-motion";
import { AlertTriangle, ClipboardCheck, CloudSun, Hotel, Plane, Phone } from "lucide-react";

import { PageContainer } from "@/components/layout/page-container";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export function DashboardPage() {
  return (
    <PageContainer>
      <div className="grid gap-4 md:grid-cols-12">
        <motion.div className="md:col-span-8" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
          <Card className="glass-card border-0 h-full">
            <CardHeader>
              <CardTitle className="text-4xl">Before We Go</CardTitle>
              <CardDescription>Passport, visa và hồ sơ bắt buộc trước ngày khởi hành.</CardDescription>
            </CardHeader>
            <CardContent className="grid gap-3 sm:grid-cols-3">
              {["Passport", "Visa", "Required Documents"].map((item) => (
                <div key={item} className="rounded-xl border border-white/50 bg-white/70 p-4">
                  <div className="flex items-center justify-between">
                    <p className="font-semibold">{item}</p>
                    <ClipboardCheck className="h-4 w-4 text-cyan-700" />
                  </div>
                  <p className="mt-2 text-sm text-slate-600">Status được đồng bộ từ `user_submissions`.</p>
                </div>
              ))}
            </CardContent>
          </Card>
        </motion.div>

        <motion.div className="md:col-span-4" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.08 }}>
          <Card className="glass-card border-0 h-full">
            <CardHeader>
              <CardTitle className="text-2xl">Announcements</CardTitle>
              <CardDescription>Banner ghim bởi admin.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="rounded-xl border border-amber-200 bg-amber-50 p-3">
                <Badge variant="secondary">Pinned</Badge>
                <p className="mt-2 text-sm text-slate-700">Nhớ check SIM roaming trước khi bay.</p>
              </div>
              <div className="rounded-xl border border-cyan-100 bg-cyan-50 p-3 text-sm text-slate-700">
                Check-in tại sân bay trước giờ khởi hành tối thiểu 120 phút.
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div className="md:col-span-6" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.12 }}>
          <Card className="glass-card border-0 h-full">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-2xl"><Plane className="h-5 w-5" /> Travel Allocation</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm text-slate-700">
              <p>Departure flight: VN1889 (SGN → LJG)</p>
              <p>Return flight: VN1890 (LJG → SGN)</p>
              <p className="flex items-center gap-2"><Hotel className="h-4 w-4" /> Bus 03 • Room 905</p>
              <p className="text-xs text-slate-500">Nguồn dữ liệu: `user_allocations`.</p>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div className="md:col-span-3" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.16 }}>
          <Card className="glass-card border-0 h-full">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-xl"><CloudSun className="h-5 w-5" /> Weather & Outfit</CardTitle>
            </CardHeader>
            <CardContent className="text-sm text-slate-700 space-y-2">
              <p>14 Apr: 17°C - 24°C</p>
              <p>Layered outfit + light rain shell.</p>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div className="md:col-span-3" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
          <Card className="glass-card border-0 h-full">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-xl"><Phone className="h-5 w-5" /> Hotline</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm">
              <button className="w-full rounded-lg border bg-white/80 px-3 py-2 text-left">Organizing Committee</button>
              <button className="w-full rounded-lg border bg-white/80 px-3 py-2 text-left">Amanotes China Support</button>
              <button className="w-full rounded-lg border bg-white/80 px-3 py-2 text-left">Tour Guide</button>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div className="md:col-span-12" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.24 }}>
          <Card className="glass-card border-0">
            <CardContent className="flex items-center gap-3 p-4 text-sm text-slate-700">
              <AlertTriangle className="h-4 w-4" /> Seat-level layout intentionally removed; allocation model keeps only flight + bus + hotel room for simpler operations.
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </PageContainer>
  );
}
