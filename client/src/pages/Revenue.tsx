import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { 
  DollarSign, 
  Plus, 
  TrendingUp,
  Calculator,
  Music
} from "lucide-react";
import { toast } from "sonner";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from "recharts";

// Payout Calculator Logic (from Spotify Payout Planner)
const SPOTIFY_RATE_PER_STREAM = 0.003; // Average rate
const DISTROKID_FEE_PERCENT = 0; // DistroKid takes 0%
const TUNECORE_FEE_PERCENT = 0; // TuneCore takes 0% after annual fee

export default function Revenue() {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [formData, setFormData] = useState({
    month: new Date().toISOString().slice(0, 7),
    platform: "spotify",
    grossUsd: "",
    streams: "",
  });

  // Calculator state
  const [calcStreams, setCalcStreams] = useState("");
  const [calcRate, setCalcRate] = useState("0.003");
  const [calcDistributor, setCalcDistributor] = useState("distrokid");

  const utils = trpc.useUtils();
  const { data: revenue, isLoading } = trpc.revenue.list.useQuery();

  const createMutation = trpc.revenue.create.useMutation({
    onSuccess: () => {
      utils.revenue.list.invalidate();
      setIsDialogOpen(false);
      setFormData({ month: new Date().toISOString().slice(0, 7), platform: "spotify", grossUsd: "", streams: "" });
      toast.success("Revenue logged");
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createMutation.mutate({
      month: formData.month,
      platform: formData.platform,
      grossUsd: Math.round(parseFloat(formData.grossUsd) * 100),
      netUsd: Math.round(parseFloat(formData.grossUsd) * 100), // Same for now
      streams: parseInt(formData.streams) || 0,
    });
  };

  const formatCurrency = (cents: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(cents / 100);
  };

  const formatNumber = (num: number) => {
    return new Intl.NumberFormat("en-US").format(num);
  };

  // Calculate estimated payout
  const calculatePayout = () => {
    const streams = parseInt(calcStreams) || 0;
    const rate = parseFloat(calcRate) || 0.003;
    const gross = streams * rate;
    
    let distributorFee = 0;
    if (calcDistributor === "cdbaby") {
      distributorFee = gross * 0.09; // CD Baby takes 9%
    }
    
    return {
      gross: gross.toFixed(2),
      fee: distributorFee.toFixed(2),
      net: (gross - distributorFee).toFixed(2),
    };
  };

  const payout = calculatePayout();

  // Prepare chart data
  const chartData = revenue?.map((r) => ({
    month: r.month,
    revenue: (r.netUsd || 0) / 100,
    streams: r.streams || 0,
  })) || [];

  const totalRevenue = revenue?.reduce((sum, r) => sum + (r.netUsd || 0), 0) || 0;
  const totalStreams = revenue?.reduce((sum, r) => sum + (r.streams || 0), 0) || 0;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Revenue</h1>
          <p className="text-muted-foreground">
            Track earnings and calculate payouts
          </p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button className="gap-2">
              <Plus className="h-4 w-4" />
              Log Revenue
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Log Revenue</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="month">Month</Label>
                <Input
                  id="month"
                  type="month"
                  value={formData.month}
                  onChange={(e) => setFormData({ ...formData, month: e.target.value })}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="platform">Platform</Label>
                <Select
                  value={formData.platform}
                  onValueChange={(value) => setFormData({ ...formData, platform: value })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="spotify">Spotify</SelectItem>
                    <SelectItem value="apple">Apple Music</SelectItem>
                    <SelectItem value="youtube">YouTube Music</SelectItem>
                    <SelectItem value="amazon">Amazon Music</SelectItem>
                    <SelectItem value="other">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="grossUsd">Amount (USD)</Label>
                <Input
                  id="grossUsd"
                  type="number"
                  step="0.01"
                  value={formData.grossUsd}
                  onChange={(e) => setFormData({ ...formData, grossUsd: e.target.value })}
                  placeholder="0.00"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="streams">Streams</Label>
                <Input
                  id="streams"
                  type="number"
                  value={formData.streams}
                  onChange={(e) => setFormData({ ...formData, streams: e.target.value })}
                  placeholder="0"
                />
              </div>
              <div className="flex justify-end gap-2">
                <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit" disabled={createMutation.isPending}>
                  {createMutation.isPending ? "Saving..." : "Log Revenue"}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Summary Cards */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <Skeleton className="h-8 w-24" />
            ) : (
              <div className="text-2xl font-bold text-accent">{formatCurrency(totalRevenue)}</div>
            )}
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Streams</CardTitle>
            <Music className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <Skeleton className="h-8 w-24" />
            ) : (
              <div className="text-2xl font-bold">{formatNumber(totalStreams)}</div>
            )}
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avg per Stream</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <Skeleton className="h-8 w-24" />
            ) : (
              <div className="text-2xl font-bold">
                ${totalStreams > 0 ? ((totalRevenue / 100) / totalStreams).toFixed(4) : "0.0000"}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="history" className="space-y-4">
        <TabsList>
          <TabsTrigger value="history">Revenue History</TabsTrigger>
          <TabsTrigger value="calculator">Payout Calculator</TabsTrigger>
        </TabsList>

        <TabsContent value="history" className="space-y-4">
          {/* Revenue Chart */}
          <Card>
            <CardHeader>
              <CardTitle>Revenue Over Time</CardTitle>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <Skeleton className="h-[300px] w-full" />
              ) : chartData.length === 0 ? (
                <div className="h-[300px] flex items-center justify-center text-muted-foreground">
                  <div className="text-center">
                    <DollarSign className="h-12 w-12 mx-auto mb-4 opacity-50" />
                    <p>No revenue data yet</p>
                    <p className="text-sm">Start logging your earnings to see trends</p>
                  </div>
                </div>
              ) : (
                <div className="h-[300px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={chartData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="oklch(0.25 0.04 280)" />
                      <XAxis dataKey="month" stroke="oklch(0.60 0.02 280)" />
                      <YAxis stroke="oklch(0.60 0.02 280)" />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: "oklch(0.14 0.025 280)",
                          border: "1px solid oklch(0.25 0.04 280)",
                          borderRadius: "8px",
                        }}
                        formatter={(value) => [`$${value}`, "Revenue"]}
                      />
                      <Bar dataKey="revenue" fill="oklch(0.72 0.22 160)" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="calculator" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calculator className="h-5 w-5" />
                Spotify Payout Calculator
              </CardTitle>
              <CardDescription>
                Estimate your earnings based on stream count
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid gap-4 md:grid-cols-3">
                <div className="space-y-2">
                  <Label htmlFor="calcStreams">Number of Streams</Label>
                  <Input
                    id="calcStreams"
                    type="number"
                    value={calcStreams}
                    onChange={(e) => setCalcStreams(e.target.value)}
                    placeholder="e.g., 10000"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="calcRate">Rate per Stream ($)</Label>
                  <Input
                    id="calcRate"
                    type="number"
                    step="0.0001"
                    value={calcRate}
                    onChange={(e) => setCalcRate(e.target.value)}
                    placeholder="0.003"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="calcDistributor">Distributor</Label>
                  <Select value={calcDistributor} onValueChange={setCalcDistributor}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="distrokid">DistroKid (0%)</SelectItem>
                      <SelectItem value="tunecore">TuneCore (0%)</SelectItem>
                      <SelectItem value="cdbaby">CD Baby (9%)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid gap-4 md:grid-cols-3">
                <Card className="bg-secondary/50">
                  <CardContent className="pt-6">
                    <p className="text-sm text-muted-foreground">Gross Earnings</p>
                    <p className="text-2xl font-bold">${payout.gross}</p>
                  </CardContent>
                </Card>
                <Card className="bg-secondary/50">
                  <CardContent className="pt-6">
                    <p className="text-sm text-muted-foreground">Distributor Fee</p>
                    <p className="text-2xl font-bold text-destructive">-${payout.fee}</p>
                  </CardContent>
                </Card>
                <Card className="bg-accent/20 border-accent">
                  <CardContent className="pt-6">
                    <p className="text-sm text-muted-foreground">Net Payout</p>
                    <p className="text-2xl font-bold text-accent">${payout.net}</p>
                  </CardContent>
                </Card>
              </div>

              <p className="text-xs text-muted-foreground">
                Note: Actual rates vary by country, subscription type, and other factors. 
                This calculator uses an average rate of $0.003 per stream.
              </p>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
