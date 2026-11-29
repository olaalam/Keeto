import React, { useState, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import api from "@/api/axios";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import { RefreshCw, Smartphone, TrendingUp } from "lucide-react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from "recharts";

const fmt = (n) => Number(n ?? 0).toLocaleString("en-US");

/**
 * Normalizes different possible backend response shapes for
 * GET /api/superadmin/app-downloads/:restaurantId
 */
const normalizeTimelineResponse = (payload) => {
  const root = payload?.data?.data ?? payload?.data ?? payload ?? {};

  const rawSeries =
    root.timeline ??
    root.series ??
    root.points ??
    root.records ??
    root.downloads ??
    root.data ??
    (Array.isArray(root) ? root : []);

  const series = (Array.isArray(rawSeries) ? rawSeries : []).map((item) => {
    const android = Number(item.android ?? item.androidDownloads ?? 0);
    const ios = Number(item.ios ?? item.iosDownloads ?? 0);
    const total = Number(item.total ?? item.totalDownloads ?? android + ios);
    return {
      period: String(
        item.period ?? item.date ?? item.label ?? item.bucket ?? item._id ?? "",
      ),
      android,
      ios,
      total,
    };
  });

  const totals = root.totals ?? root.summary ?? {};
  const androidTotal =
    totals.android ??
    totals.androidDownloads ??
    series.reduce((sum, r) => sum + r.android, 0);
  const iosTotal =
    totals.ios ??
    totals.iosDownloads ??
    series.reduce((sum, r) => sum + r.ios, 0);
  const grandTotal =
    totals.total ?? totals.totalDownloads ?? androidTotal + iosTotal;

  return {
    series,
    totals: {
      android: Number(androidTotal),
      ios: Number(iosTotal),
      total: Number(grandTotal),
    },
  };
};

export default function RestaurantDownloadsDialog({
  restaurant,
  open,
  onOpenChange,
  initialFrom = "",
  initialTo = "",
  onSyncRestaurant,
}) {
  const [groupBy, setGroupBy] = useState("month");
  const [from, setFrom] = useState(initialFrom);
  const [to, setTo] = useState(initialTo);

  const restaurantId = restaurant?.restaurantId ?? restaurant?.id ?? "";
  const restaurantName =
    restaurant?.name || restaurant?.restaurantName || "Restaurant";

  const { data, isLoading, isError, error, refetch, isFetching } = useQuery({
    queryKey: ["restaurantAppDownloads", restaurantId, groupBy, from, to],
    queryFn: async () => {
      const res = await api.get(`/api/superadmin/app-downloads/${restaurantId}`, {
        params: {
          groupBy,
          from: from || undefined,
          to: to || undefined,
        },
      });
      return normalizeTimelineResponse(res.data);
    },
    enabled: open && !!restaurantId,
  });

  const series = useMemo(() => data?.series ?? [], [data]);
  const totals = data?.totals ?? { android: 0, ios: 0, total: 0 };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <div className="flex flex-wrap items-center justify-between gap-3 pr-6">
            <div>
              <DialogTitle className="flex items-center gap-2 text-lg">
                <TrendingUp className="h-5 w-5 text-primary" />
                {restaurantName} — Downloads Over Time
              </DialogTitle>
              <DialogDescription>
                {restaurant?.nameAr ? `${restaurant.nameAr} • ` : ""}
                Breakdown of Android and iOS downloads grouped by {groupBy}.
              </DialogDescription>
            </div>
            {onSyncRestaurant && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => onSyncRestaurant(restaurantId)}
                className="gap-1.5"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                Sync Restaurant
              </Button>
            )}
          </div>
        </DialogHeader>

        {/* Filters */}
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 bg-slate-50 p-3 rounded-lg border">
          <div className="space-y-1">
            <Label className="text-xs text-slate-600">Group By</Label>
            <Select value={groupBy} onValueChange={setGroupBy}>
              <SelectTrigger className="h-9 bg-white">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="day">Day</SelectItem>
                <SelectItem value="month">Month</SelectItem>
                <SelectItem value="year">Year</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1">
            <Label className="text-xs text-slate-600">From</Label>
            <Input
              type="date"
              value={from}
              onChange={(e) => setFrom(e.target.value)}
              className="h-9 bg-white"
            />
          </div>

          <div className="space-y-1">
            <Label className="text-xs text-slate-600">To</Label>
            <Input
              type="date"
              value={to}
              onChange={(e) => setTo(e.target.value)}
              className="h-9 bg-white"
            />
          </div>

          <div className="flex items-end gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="h-9 flex-1 bg-white"
              onClick={() => {
                setFrom("");
                setTo("");
                setGroupBy("month");
              }}
            >
              Reset
            </Button>
            <Button
              type="button"
              variant="outline"
              size="icon"
              className="h-9 w-9 bg-white"
              onClick={() => refetch()}
              disabled={isFetching}
              title="Refresh"
            >
              <RefreshCw
                className={`h-4 w-4 ${isFetching ? "animate-spin" : ""}`}
              />
            </Button>
          </div>
        </div>

        {/* Summary KPIs */}
        <div className="grid grid-cols-3 gap-3">
          <div className="rounded-lg border bg-white p-3">
            <div className="text-xs text-slate-500">Total Downloads</div>
            <div className="text-xl font-bold text-slate-900 mt-1">
              {fmt(totals.total)}
            </div>
          </div>
          <div className="rounded-lg border bg-white p-3">
            <div className="text-xs text-emerald-600 font-medium">Android</div>
            <div className="text-xl font-bold text-slate-900 mt-1">
              {fmt(totals.android)}
            </div>
          </div>
          <div className="rounded-lg border bg-white p-3">
            <div className="text-xs text-blue-600 font-medium">iOS</div>
            <div className="text-xl font-bold text-slate-900 mt-1">
              {fmt(totals.ios)}
            </div>
          </div>
        </div>

        {/* Chart */}
        {isLoading ? (
          <Skeleton className="h-64 w-full rounded-lg" />
        ) : isError ? (
          <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-600">
            {error?.response?.data?.message ||
              error?.message ||
              "Failed to load restaurant downloads timeline."}
          </div>
        ) : series.length === 0 ? (
          <div className="rounded-lg border bg-slate-50 p-8 text-center text-sm text-slate-500">
            <Smartphone className="h-8 w-8 mx-auto mb-2 text-slate-400" />
            No download records found for the selected period.
          </div>
        ) : (
          <>
            <div className="h-64 w-full rounded-lg border bg-white p-3">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={series}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="period" tick={{ fontSize: 12 }} />
                  <YAxis tick={{ fontSize: 12 }} />
                  <Tooltip />
                  <Legend />
                  <Bar
                    dataKey="android"
                    name="Android"
                    fill="#10b981"
                    radius={[4, 4, 0, 0]}
                  />
                  <Bar
                    dataKey="ios"
                    name="iOS"
                    fill="#3b82f6"
                    radius={[4, 4, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>

            {/* Period Breakdown Table */}
            <div className="rounded-lg border bg-white overflow-hidden">
              <Table>
                <TableHeader>
                  <TableRow className="bg-slate-50">
                    <TableHead>Period</TableHead>
                    <TableHead className="text-right">Android</TableHead>
                    <TableHead className="text-right">iOS</TableHead>
                    <TableHead className="text-right">Total</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {series.map((row) => (
                    <TableRow key={row.period}>
                      <TableCell className="font-medium">
                        {row.period}
                      </TableCell>
                      <TableCell className="text-right text-emerald-700 font-medium">
                        {fmt(row.android)}
                      </TableCell>
                      <TableCell className="text-right text-blue-700 font-medium">
                        {fmt(row.ios)}
                      </TableCell>
                      <TableCell className="text-right font-semibold">
                        {fmt(row.total)}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
