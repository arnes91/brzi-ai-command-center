import { useState, useMemo } from "react";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { toast } from "sonner";
import { 
  Search, Filter, Download, Tag, DollarSign, Music, 
  TrendingUp, ChevronLeft, ChevronRight, Loader2, 
  BarChart3, PieChart, ArrowUpDown, X
} from "lucide-react";
import { PieChart as RechartsPie, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Legend } from "recharts";

const COLORS = ["#a855f7", "#22c55e", "#3b82f6", "#f59e0b", "#ef4444", "#06b6d4", "#ec4899", "#8b5cf6"];

export default function EarningsExplorer() {
  const [search, setSearch] = useState("");
  const [storeFilter, setStoreFilter] = useState<string>("all");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [page, setPage] = useState(0);
  const [sortField, setSortField] = useState<string>("date");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");
  const [editingCategory, setEditingCategory] = useState<{ id: number; category: string } | null>(null);
  const [editingTags, setEditingTags] = useState<{ id: number; tags: string } | null>(null);
  const pageSize = 50;

  const utils = trpc.useUtils();
  
  const { data: earningsData, isLoading } = trpc.importedEarnings.list.useQuery({
    store: storeFilter !== "all" ? storeFilter : undefined,
    category: categoryFilter !== "all" ? categoryFilter : undefined,
    search: search || undefined,
    limit: pageSize,
    offset: page * pageSize,
  });

  const { data: storeSummary } = trpc.importedEarnings.summaryByStore.useQuery();
  const { data: monthSummary } = trpc.importedEarnings.summaryByMonth.useQuery();

  const updateCategoryMutation = trpc.importedEarnings.updateCategory.useMutation({
    onSuccess: () => {
      toast.success("Category updated");
      utils.importedEarnings.list.invalidate();
      setEditingCategory(null);
    },
  });

  const updateTagsMutation = trpc.importedEarnings.updateTags.useMutation({
    onSuccess: () => {
      toast.success("Tags updated");
      utils.importedEarnings.list.invalidate();
      setEditingTags(null);
    },
  });

  // Get unique stores and categories for filters
  const uniqueStores = useMemo(() => {
    if (!storeSummary) return [];
    return storeSummary.map(s => s.store).filter(Boolean) as string[];
  }, [storeSummary]);

  const uniqueCategories = useMemo(() => {
    if (!earningsData?.data) return [];
    const cats = new Set(earningsData.data.map(e => e.category).filter(Boolean));
    return Array.from(cats) as string[];
  }, [earningsData]);

  // Prepare chart data
  const pieData = useMemo(() => {
    if (!storeSummary) return [];
    return storeSummary.map(s => ({
      name: s.store || "Unknown",
      value: (s.totalEarnings || 0) / 100,
    })).filter(d => d.value > 0);
  }, [storeSummary]);

  const barData = useMemo(() => {
    if (!monthSummary) return [];
    return monthSummary.slice(-12).map(m => ({
      month: m.month || "Unknown",
      earnings: (m.totalEarnings || 0) / 100,
      streams: (m.totalStreams || 0) / 1000,
    }));
  }, [monthSummary]);

  const totalEarnings = useMemo(() => {
    if (!storeSummary) return 0;
    return storeSummary.reduce((sum, s) => sum + (s.totalEarnings || 0), 0) / 100;
  }, [storeSummary]);

  const totalStreams = useMemo(() => {
    if (!storeSummary) return 0;
    return storeSummary.reduce((sum, s) => sum + (s.totalStreams || 0), 0);
  }, [storeSummary]);

  const handleExport = () => {
    if (!earningsData?.data) return;
    
    const headers = ["Date", "Store", "Artist", "Title", "ISRC", "Streams", "Earnings", "Category", "Tags"];
    const rows = earningsData.data.map(e => [
      e.reportingDate ? new Date(e.reportingDate).toISOString().split("T")[0] : "",
      e.store || "",
      e.artist || "",
      e.title || "",
      e.isrc || "",
      e.quantity || 0,
      ((e.earningsCents || 0) / 100).toFixed(4),
      e.category || "",
      e.tags || "",
    ]);
    
    const csv = [headers.join(","), ...rows.map(r => r.map(c => `"${c}"`).join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `earnings-export-${new Date().toISOString().split("T")[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success("Exported to CSV");
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-white">Earnings Explorer</h1>
          <p className="text-muted-foreground mt-1">
            Analyze, filter, and categorize your imported earnings data
          </p>
        </div>
        <Button onClick={handleExport} variant="outline" className="gap-2">
          <Download className="h-4 w-4" />
          Export CSV
        </Button>
      </div>

      {/* Summary Cards */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card className="bg-card border-border">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Earnings</p>
                <p className="text-2xl font-bold text-green-400">${totalEarnings.toFixed(2)}</p>
              </div>
              <DollarSign className="h-8 w-8 text-green-400/50" />
            </div>
          </CardContent>
        </Card>
        <Card className="bg-card border-border">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Streams</p>
                <p className="text-2xl font-bold text-primary">{totalStreams.toLocaleString()}</p>
              </div>
              <Music className="h-8 w-8 text-primary/50" />
            </div>
          </CardContent>
        </Card>
        <Card className="bg-card border-border">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Platforms</p>
                <p className="text-2xl font-bold text-blue-400">{uniqueStores.length}</p>
              </div>
              <BarChart3 className="h-8 w-8 text-blue-400/50" />
            </div>
          </CardContent>
        </Card>
        <Card className="bg-card border-border">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Records</p>
                <p className="text-2xl font-bold text-amber-400">{earningsData?.total?.toLocaleString() || 0}</p>
              </div>
              <TrendingUp className="h-8 w-8 text-amber-400/50" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Charts */}
      <div className="grid gap-4 md:grid-cols-2">
        <Card className="bg-card border-border">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <PieChart className="h-5 w-5 text-primary" />
              Earnings by Platform
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[250px]">
              <ResponsiveContainer width="100%" height="100%">
                <RechartsPie>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={100}
                    paddingAngle={2}
                    dataKey="value"
                    label={({ name, value }) => `${name}: $${value.toFixed(2)}`}
                    labelLine={false}
                  >
                    {pieData.map((_, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value: number) => `$${value.toFixed(2)}`} />
                </RechartsPie>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-card border-border">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BarChart3 className="h-5 w-5 text-primary" />
              Monthly Earnings Trend
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[250px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={barData}>
                  <XAxis dataKey="month" tick={{ fill: "#888", fontSize: 10 }} />
                  <YAxis tick={{ fill: "#888", fontSize: 10 }} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: "#1a1a2e", border: "1px solid #333" }}
                    formatter={(value: number, name: string) => [
                      name === "earnings" ? `$${value.toFixed(2)}` : `${value.toFixed(1)}K`,
                      name === "earnings" ? "Earnings" : "Streams"
                    ]}
                  />
                  <Legend />
                  <Bar dataKey="earnings" fill="#a855f7" name="Earnings ($)" />
                  <Bar dataKey="streams" fill="#22c55e" name="Streams (K)" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card className="bg-card border-border">
        <CardContent className="pt-6">
          <div className="flex flex-wrap gap-4 items-end">
            <div className="flex-1 min-w-[200px]">
              <Label>Search</Label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search by title, artist..."
                  value={search}
                  onChange={(e) => { setSearch(e.target.value); setPage(0); }}
                  className="pl-10 bg-background"
                />
              </div>
            </div>
            <div className="w-[180px]">
              <Label>Platform</Label>
              <Select value={storeFilter} onValueChange={(v) => { setStoreFilter(v); setPage(0); }}>
                <SelectTrigger className="bg-background">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Platforms</SelectItem>
                  {uniqueStores.map(store => (
                    <SelectItem key={store} value={store}>{store}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="w-[180px]">
              <Label>Category</Label>
              <Select value={categoryFilter} onValueChange={(v) => { setCategoryFilter(v); setPage(0); }}>
                <SelectTrigger className="bg-background">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Categories</SelectItem>
                  {uniqueCategories.map(cat => (
                    <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            {(search || storeFilter !== "all" || categoryFilter !== "all") && (
              <Button 
                variant="ghost" 
                size="sm"
                onClick={() => {
                  setSearch("");
                  setStoreFilter("all");
                  setCategoryFilter("all");
                  setPage(0);
                }}
              >
                <X className="h-4 w-4 mr-1" />
                Clear Filters
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Data Table */}
      <Card className="bg-card border-border">
        <CardHeader>
          <CardTitle>Earnings Data</CardTitle>
          <CardDescription>
            {earningsData?.total || 0} records found
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            </div>
          ) : earningsData?.data && earningsData.data.length > 0 ? (
            <>
              <div className="overflow-x-auto rounded-lg border border-border">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-muted/50">
                      <TableHead className="cursor-pointer" onClick={() => {
                        setSortField("date");
                        setSortDir(sortDir === "asc" ? "desc" : "asc");
                      }}>
                        <div className="flex items-center gap-1">
                          Date
                          <ArrowUpDown className="h-3 w-3" />
                        </div>
                      </TableHead>
                      <TableHead>Store</TableHead>
                      <TableHead>Title</TableHead>
                      <TableHead>Artist</TableHead>
                      <TableHead className="text-right">Streams</TableHead>
                      <TableHead className="text-right">Earnings</TableHead>
                      <TableHead>Category</TableHead>
                      <TableHead>Tags</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {earningsData.data.map((row) => (
                      <TableRow key={row.id}>
                        <TableCell className="text-muted-foreground">
                          {row.reportingDate 
                            ? new Date(row.reportingDate).toLocaleDateString()
                            : row.saleMonth || "-"
                          }
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline" className="text-xs">
                            {row.store || "-"}
                          </Badge>
                        </TableCell>
                        <TableCell className="font-medium max-w-[200px] truncate">
                          {row.title || "-"}
                        </TableCell>
                        <TableCell className="text-muted-foreground max-w-[150px] truncate">
                          {row.artist || "-"}
                        </TableCell>
                        <TableCell className="text-right">
                          {(row.quantity || 0).toLocaleString()}
                        </TableCell>
                        <TableCell className="text-right font-medium text-green-400">
                          ${((row.earningsCents || 0) / 100).toFixed(4)}
                        </TableCell>
                        <TableCell>
                          <Dialog>
                            <DialogTrigger asChild>
                              <Button 
                                variant="ghost" 
                                size="sm" 
                                className="h-6 px-2"
                                onClick={() => setEditingCategory({ id: row.id, category: row.category || "" })}
                              >
                                {row.category ? (
                                  <Badge className="bg-primary/20 text-primary">{row.category}</Badge>
                                ) : (
                                  <span className="text-muted-foreground text-xs">+ Add</span>
                                )}
                              </Button>
                            </DialogTrigger>
                            <DialogContent>
                              <DialogHeader>
                                <DialogTitle>Edit Category</DialogTitle>
                                <DialogDescription>
                                  Categorize "{row.title}" for better organization
                                </DialogDescription>
                              </DialogHeader>
                              <div className="space-y-4 pt-4">
                                <Input
                                  placeholder="Enter category..."
                                  value={editingCategory?.category || ""}
                                  onChange={(e) => setEditingCategory(prev => prev ? { ...prev, category: e.target.value } : null)}
                                />
                                <div className="flex gap-2 flex-wrap">
                                  {["Singles", "Albums", "Features", "Remixes", "Covers"].map(cat => (
                                    <Badge 
                                      key={cat}
                                      variant="outline" 
                                      className="cursor-pointer hover:bg-primary/20"
                                      onClick={() => setEditingCategory(prev => prev ? { ...prev, category: cat } : null)}
                                    >
                                      {cat}
                                    </Badge>
                                  ))}
                                </div>
                                <Button 
                                  className="w-full"
                                  onClick={() => {
                                    if (editingCategory) {
                                      updateCategoryMutation.mutate(editingCategory);
                                    }
                                  }}
                                  disabled={updateCategoryMutation.isPending}
                                >
                                  {updateCategoryMutation.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : "Save Category"}
                                </Button>
                              </div>
                            </DialogContent>
                          </Dialog>
                        </TableCell>
                        <TableCell>
                          <Dialog>
                            <DialogTrigger asChild>
                              <Button 
                                variant="ghost" 
                                size="sm" 
                                className="h-6 px-2"
                                onClick={() => setEditingTags({ id: row.id, tags: row.tags || "" })}
                              >
                                {row.tags ? (
                                  <div className="flex gap-1">
                                    {row.tags.split(",").slice(0, 2).map((tag, i) => (
                                      <Badge key={i} variant="secondary" className="text-xs">{tag.trim()}</Badge>
                                    ))}
                                    {row.tags.split(",").length > 2 && (
                                      <Badge variant="secondary" className="text-xs">+{row.tags.split(",").length - 2}</Badge>
                                    )}
                                  </div>
                                ) : (
                                  <Tag className="h-3 w-3 text-muted-foreground" />
                                )}
                              </Button>
                            </DialogTrigger>
                            <DialogContent>
                              <DialogHeader>
                                <DialogTitle>Edit Tags</DialogTitle>
                                <DialogDescription>
                                  Add comma-separated tags for "{row.title}"
                                </DialogDescription>
                              </DialogHeader>
                              <div className="space-y-4 pt-4">
                                <Input
                                  placeholder="tag1, tag2, tag3..."
                                  value={editingTags?.tags || ""}
                                  onChange={(e) => setEditingTags(prev => prev ? { ...prev, tags: e.target.value } : null)}
                                />
                                <Button 
                                  className="w-full"
                                  onClick={() => {
                                    if (editingTags) {
                                      updateTagsMutation.mutate(editingTags);
                                    }
                                  }}
                                  disabled={updateTagsMutation.isPending}
                                >
                                  {updateTagsMutation.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : "Save Tags"}
                                </Button>
                              </div>
                            </DialogContent>
                          </Dialog>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>

              {/* Pagination */}
              <div className="flex items-center justify-between mt-4">
                <p className="text-sm text-muted-foreground">
                  Showing {page * pageSize + 1} - {Math.min((page + 1) * pageSize, earningsData.total)} of {earningsData.total}
                </p>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setPage(p => Math.max(0, p - 1))}
                    disabled={page === 0}
                  >
                    <ChevronLeft className="h-4 w-4" />
                    Previous
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setPage(p => p + 1)}
                    disabled={(page + 1) * pageSize >= earningsData.total}
                  >
                    Next
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </>
          ) : (
            <div className="text-center py-12 text-muted-foreground">
              <DollarSign className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>No earnings data found.</p>
              <p className="text-sm">Import data from the Data Import page to get started.</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
