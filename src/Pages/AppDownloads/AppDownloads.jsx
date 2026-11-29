import React, { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import api from "@/api/axios";
import { toast } from "sonner";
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
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Download,
  RefreshCw,
  Search,
  Smartphone,
  BarChart3,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
} from "lucide-react";
import RestaurantDownloadsDialog from "./RestaurantDownloadsDialog";

const fmt = (n) => Number(n ?? 0).toLocaleString("en-US");

/**
 * Normalizes different possible backend response shapes for
 * GET /api/superadmin/app-downloads
 */
const normalizeListResponse = (payload) => {
  const root = payload?.data?.data ?? payload?.data ?? payload ?? {};

  const rawItems =
    root.restaurants ??
    root.items ??
    root.rows ??
    root.results ??
    root.data ??
    (Array.isArray(root) ? root : []);

  const items = (Array.isArray(rawItems) ? rawItems : []).map((row) => {
    const rest = row.restaurant ?? row.restaurantDetails ?? {};
    const dl = row.downloads ?? {};
    const android = Number(dl.android ?? row.android ?? row.androidDownloads ?? 0);
    const ios = Number(dl.ios ?? row.ios ?? row.iosDownloads ?? 0);
    const total = Number(
      dl.total ?? row.total ?? row.totalDownloads ?? android + ios,
    );

    return {
      restaurantId: row.restaurantId ?? rest.id ?? row.id,
      name: row.name ?? row.restaurantName ?? rest.name ?? "Unknown",
      nameAr: row.nameAr ?? rest.nameAr ?? "",
      logo: row.logo ?? rest.logo ?? "",
      iosApp: row.iosApp ?? rest.iosApp ?? null,
      androidApp: row.androidApp ?? rest.androidApp ?? null,
      appBundleId: row.appBundleId ?? rest.appBundleId ?? null,
      androidPackageName:
        row.androidPackageName ?? rest.androidPackageName ?? null,
      appleAppId: row.appleAppId ?? rest.appleAppId ?? null,
      lastDataDate: row.lastDataDate ?? null,
      android,
      ios,
      total,
    };
  });

  const grand =
    root.grandTotals ?? root.grandTotal ?? root.totals ?? root.summary ?? {};
  const grandAndroid =
    grand.android ??
    grand.androidDownloads ??
    items.reduce((s, r) => s + r.android, 0);
  const grandIos =
    grand.ios ??
    grand.iosDownloads ??
    items.reduce((s, r) => s + r.ios, 0);
  const grandTotal =
    grand.total ?? grand.totalDownloads ?? grandAndroid + grandIos;

  const pag = root.pagination ?? root.meta ?? {};
  const totalCount = Number(
    pag.total ?? pag.totalItems ?? pag.count ?? root.totalCount ?? items.length,
  );
  const totalPages = Number(
    pag.totalPages ?? pag.pages ?? Math.max(1, Math.ceil(totalCount / (Number(pag.limit) || 20))),
  );

  return {
    items,
    grandTotals: {
      android: Number(grandAndroid),
      ios: Number(grandIos),
      total: Number(grandTotal),
    },
    pagination: {
      page: Number(pag.page ?? pag.currentPage ?? 1),
      totalPages,
      totalCount,
    },
  };
};

export default function AppDownloads() {
  const queryClient = useQueryClient();

  // List filters
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState("20");
  const [platform, setPlatform] = useState("all");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");

  // Selected restaurant for "over time" modal
  const [selectedRestaurant, setSelectedRestaurant] = useState(null);

  // Sync dialog state
  const [syncOpen, setSyncOpen] = useState(false);
  const [syncMode, setSyncMode] = useState("yesterday"); // "yesterday" | "custom"
  const [syncPlatform, setSyncPlatform] = useState("all");
  const [syncFrom, setSyncFrom] = useState("");
  const [syncTo, setSyncTo] = useState("");
  const [syncRestaurantId, setSyncRestaurantId] = useState("");

  // Debounce search input
  useEffect(() => {
    const t = setTimeout(() => {
      setSearch(searchInput.trim());
      setPage(1);
    }, 350);
    return () => clearTimeout(t);
  }, [searchInput]);

  const { data, isLoading, isError, error, isFetching } = useQuery({
    queryKey: ["appDownloads", page, limit, platform, from, to, search],
    queryFn: async () => {
      const res = await api.get("/api/superadmin/app-downloads", {
        params: {
          page,
          limit,
          platform,
          from: from || undefined,
          to: to || undefined,
          search: search || undefined,
        },
      });
      return normalizeListResponse(res.data);
    },
    keepPreviousData: true,
  });

  const syncMutation = useMutation({
    mutationFn: async (body) => {
      const res = await api.post("/api/superadmin/app-downloads/sync", body);
      return res.data;
    },
    onSuccess: (res) => {
      toast.success(res?.message || "App downloads synced successfully.");
      queryClient.invalidateQueries({ queryKey: ["appDownloads"] });
      queryClient.invalidateQueries({ queryKey: ["restaurantAppDownloads"] });
      setSyncOpen(false);
    },
    onError: (err) => {
      toast.error(
        err?.response?.data?.message ||
          err?.message ||
          "Failed to sync app downloads.",
      );
    },
  });

  const handleOpenSync = (presetRestaurantId = "") => {
    if (presetRestaurantId) {
      setSyncMode("custom");
      setSyncRestaurantId(presetRestaurantId);
    } else {
      setSyncMode("yesterday");
      setSyncRestaurantId("");
    }
    setSyncOpen(true);
  };

  const handleConfirmSync = (e) => {
    e.preventDefault();
    if (syncMode === "yesterday") {
      syncMutation.mutate({});
      return;
    }

    const payload = {
      platform: syncPlatform || "all",
    };
    if (syncFrom) payload.from = syncFrom;
    if (syncTo) payload.to = syncTo;
    if (syncRestaurantId.trim()) payload.restaurantId = syncRestaurantId.trim();

    syncMutation.mutate(payload);
  };

  const handleResetFilters = () => {
    setSearchInput("");
    setSearch("");
    setPlatform("all");
    setFrom("");
    setTo("");
    setLimit("20");
    setPage(1);
  };

  const items = data?.items ?? [];
  const grandTotals = data?.grandTotals ?? { android: 0, ios: 0, total: 0 };
  const pagination = data?.pagination ?? { page: 1, totalPages: 1, totalCount: 0 };

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 flex items-center gap-2">
            <Download className="h-6 w-6 text-primary" />
            App Downloads
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Track Google Play &amp; App Store downloads per restaurant and sync
            store counts.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={() => syncMutation.mutate({})}
            disabled={syncMutation.isPending}
            className="gap-2"
          >
            <RefreshCw
              className={`h-4 w-4 ${syncMutation.isPending ? "animate-spin" : ""}`}
            />
            Sync Yesterday
          </Button>
          <Button
            type="button"
            onClick={() => handleOpenSync("")}
            className="gap-2"
          >
            <RefreshCw className="h-4 w-4" />
            Custom Sync
          </Button>
        </div>
      </div>

      {/* Grand Totals Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-xl border bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Total Downloads
            </span>
            <Smartphone className="h-4 w-4 text-primary" />
          </div>
          <div className="text-2xl font-bold text-slate-900 mt-2">
            {isLoading ? <Skeleton className="h-8 w-24" /> : fmt(grandTotals.total)}
          </div>
        </div>

        <div className="rounded-xl border bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-emerald-600">
              Android (Google Play)
            </span>
            <Badge variant="secondary" className="bg-emerald-50 text-emerald-700">
              Android
            </Badge>
          </div>
          <div className="text-2xl font-bold text-slate-900 mt-2">
            {isLoading ? (
              <Skeleton className="h-8 w-24" />
            ) : (
              fmt(grandTotals.android)
            )}
          </div>
        </div>

        <div className="rounded-xl border bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-blue-600">
              iOS (App Store)
            </span>
            <Badge variant="secondary" className="bg-blue-50 text-blue-700">
              iOS
            </Badge>
          </div>
          <div className="text-2xl font-bold text-slate-900 mt-2">
            {isLoading ? <Skeleton className="h-8 w-24" /> : fmt(grandTotals.ios)}
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="rounded-xl border bg-white p-4 shadow-sm">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
          <div className="lg:col-span-2 space-y-1">
            <Label className="text-xs text-slate-600">Search Restaurant</Label>
            <div className="relative">
              <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <Input
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Restaurant name or Arabic name..."
                className="pl-9 h-9"
              />
            </div>
          </div>

          <div className="space-y-1">
            <Label className="text-xs text-slate-600">Platform</Label>
            <Select
              value={platform}
              onValueChange={(v) => {
                setPlatform(v);
                setPage(1);
              }}
            >
              <SelectTrigger className="h-9">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Platforms</SelectItem>
                <SelectItem value="android">Android</SelectItem>
                <SelectItem value="ios">iOS</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1">
            <Label className="text-xs text-slate-600">From</Label>
            <Input
              type="date"
              value={from}
              onChange={(e) => {
                setFrom(e.target.value);
                setPage(1);
              }}
              className="h-9"
            />
          </div>

          <div className="space-y-1">
            <Label className="text-xs text-slate-600">To</Label>
            <Input
              type="date"
              value={to}
              onChange={(e) => {
                setTo(e.target.value);
                setPage(1);
              }}
              className="h-9"
            />
          </div>

          <div className="flex items-end gap-2">
            <div className="space-y-1 flex-1">
              <Label className="text-xs text-slate-600">Rows</Label>
              <Select
                value={limit}
                onValueChange={(v) => {
                  setLimit(v);
                  setPage(1);
                }}
              >
                <SelectTrigger className="h-9">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="20">20</SelectItem>
                  <SelectItem value="50">50</SelectItem>
                  <SelectItem value="100">100</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <Button
              type="button"
              variant="outline"
              size="icon"
              className="h-9 w-9 shrink-0"
              onClick={handleResetFilters}
              title="Reset Filters"
            >
              <RotateCcw className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="rounded-xl border bg-white shadow-sm overflow-hidden">
        {isLoading ? (
          <div className="p-6 space-y-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <Skeleton key={i} className="h-10 w-full" />
            ))}
          </div>
        ) : isError ? (
          <div className="p-6 text-sm text-red-600 bg-red-50">
            {error?.response?.data?.message ||
              error?.message ||
              "Failed to load app downloads."}
          </div>
        ) : items.length === 0 ? (
          <div className="p-12 text-center text-slate-500 text-sm">
            <Smartphone className="h-10 w-10 mx-auto mb-2 text-slate-300" />
            No restaurant download data found. Try adjusting filters or running a
            sync.
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow className="bg-slate-50">
                <TableHead className="w-12">#</TableHead>
                <TableHead>Restaurant</TableHead>
                <TableHead>Store Links / IDs</TableHead>
                <TableHead className="text-right">Android</TableHead>
                <TableHead className="text-right">iOS</TableHead>
                <TableHead className="text-right">Total</TableHead>
                <TableHead>Last Synced</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {items.map((row, idx) => (
                <TableRow
                  key={row.restaurantId || idx}
                  className="cursor-pointer hover:bg-slate-50/80"
                  onClick={() => setSelectedRestaurant(row)}
                >
                  <TableCell className="text-slate-500 text-xs">
                    {(page - 1) * Number(limit) + idx + 1}
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      {row.logo ? (
                        <img
                          src={row.logo}
                          alt={row.name}
                          className="h-8 w-8 rounded-md object-cover border bg-slate-50"
                        />
                      ) : (
                        <div className="h-8 w-8 rounded-md bg-slate-100 flex items-center justify-center text-xs font-semibold text-slate-500">
                          {row.name?.[0] || "R"}
                        </div>
                      )}
                      <div>
                        <div className="font-medium text-slate-900">
                          {row.name}
                        </div>
                        {row.nameAr && (
                          <div className="text-xs text-slate-500">
                            {row.nameAr}
                          </div>
                        )}
                      </div>
                    </div>
                  </TableCell>
                  <TableCell onClick={(e) => e.stopPropagation()}>
                    <div className="flex flex-wrap items-center gap-1.5">
                      {row.androidApp && (
                        <a
                          href={row.androidApp.trim()}
                          target="_blank"
                          rel="noreferrer"
                          className="text-[11px] px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 hover:bg-emerald-100 font-medium"
                        >
                          Google Play
                        </a>
                      )}
                      {row.iosApp && (
                        <a
                          href={row.iosApp.trim()}
                          target="_blank"
                          rel="noreferrer"
                          className="text-[11px] px-2 py-0.5 rounded bg-blue-50 text-blue-700 hover:bg-blue-100 font-medium"
                        >
                          App Store
                        </a>
                      )}
                      {!row.androidApp && !row.iosApp && (
                        <span className="text-xs text-slate-400">—</span>
                      )}
                    </div>
                  </TableCell>
                  <TableCell className="text-right font-medium text-emerald-700">
                    {fmt(row.android)}
                  </TableCell>
                  <TableCell className="text-right font-medium text-blue-700">
                    {fmt(row.ios)}
                  </TableCell>
                  <TableCell className="text-right font-bold text-slate-900">
                    {fmt(row.total)}
                  </TableCell>
                  <TableCell className="text-xs text-slate-500">
                    {row.lastDataDate || "—"}
                  </TableCell>
                  <TableCell
                    className="text-right"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      className="gap-1.5 h-8"
                      onClick={() => setSelectedRestaurant(row)}
                    >
                      <BarChart3 className="h-3.5 w-3.5" />
                      Over Time
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}

        {/* Pagination */}
        {items.length > 0 && (
          <div className="flex items-center justify-between border-t px-4 py-3 text-xs text-slate-600 bg-slate-50/50">
            <div>
              Page <span className="font-semibold">{page}</span> of{" "}
              <span className="font-semibold">{pagination.totalPages}</span> (
              {fmt(pagination.totalCount)} restaurants)
              {isFetching && (
                <span className="ml-2 text-primary">Updating...</span>
              )}
            </div>
            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="h-8 gap-1"
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
              >
                <ChevronLeft className="h-3.5 w-3.5" />
                Prev
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="h-8 gap-1"
                disabled={page >= pagination.totalPages}
                onClick={() => setPage((p) => p + 1)}
              >
                Next
                <ChevronRight className="h-3.5 w-3.5" />
              </Button>
            </div>
          </div>
        )}
      </div>

      {/* Restaurant Over-Time Modal */}
      <RestaurantDownloadsDialog
        restaurant={selectedRestaurant}
        open={!!selectedRestaurant}
        onOpenChange={(open) => {
          if (!open) setSelectedRestaurant(null);
        }}
        initialFrom={from}
        initialTo={to}
        onSyncRestaurant={(restId) => handleOpenSync(restId)}
      />

      {/* Sync Downloads Modal */}
      <Dialog open={syncOpen} onOpenChange={setSyncOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Sync App Downloads</DialogTitle>
            <DialogDescription>
              Pull download counts from Google Play and App Store Connect.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleConfirmSync} className="space-y-4">
            <div className="space-y-1.5">
              <Label className="text-xs">Sync Mode</Label>
              <Select value={syncMode} onValueChange={setSyncMode}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="yesterday">
                    Yesterday (All Platforms &amp; Restaurants)
                  </SelectItem>
                  <SelectItem value="custom">
                    Custom Date Range / Platform / Restaurant
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>

            {syncMode === "custom" && (
              <>
                <div className="space-y-1.5">
                  <Label className="text-xs">Platform</Label>
                  <Select value={syncPlatform} onValueChange={setSyncPlatform}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All</SelectItem>
                      <SelectItem value="android">Android</SelectItem>
                      <SelectItem value="ios">iOS</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <Label className="text-xs">From</Label>
                    <Input
                      type="date"
                      value={syncFrom}
                      onChange={(e) => setSyncFrom(e.target.value)}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs">To</Label>
                    <Input
                      type="date"
                      value={syncTo}
                      onChange={(e) => setSyncTo(e.target.value)}
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <Label className="text-xs">
                    Restaurant ID (optional — leave empty for all)
                  </Label>
                  <Input
                    value={syncRestaurantId}
                    onChange={(e) => setSyncRestaurantId(e.target.value)}
                    placeholder="e.g. baf7318a-7936-425d-8d99-b25ef3be365d"
                  />
                </div>
              </>
            )}

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setSyncOpen(false)}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={syncMutation.isPending} className="gap-2">
                <RefreshCw
                  className={`h-4 w-4 ${syncMutation.isPending ? "animate-spin" : ""}`}
                />
                {syncMutation.isPending ? "Syncing..." : "Start Sync"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
