import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { 
  Music, 
  TrendingUp, 
  DollarSign, 
  Target, 
  MessageSquare,
  RefreshCw,
  Sparkles
} from "lucide-react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area } from "recharts";
import { useState } from "react";

// Mock data for charts (will be replaced with real data)
const mockStreamData = [
  { name: "Jan", streams: 4000, revenue: 240 },
  { name: "Feb", streams: 3000, revenue: 180 },
  { name: "Mar", streams: 5000, revenue: 300 },
  { name: "Apr", streams: 4500, revenue: 270 },
  { name: "May", streams: 6000, revenue: 360 },
  { name: "Jun", streams: 5500, revenue: 330 },
];

export default function Dashboard() {
  const { data: stats, isLoading: statsLoading } = trpc.dashboard.stats.useQuery();
  const [insight, setInsight] = useState<string | null>(null);
  const quickInsightMutation = trpc.ai.quickInsight.useMutation({
    onSuccess: (data) => {
      setInsight(data.insight);
    },
  });

  const formatCurrency = (cents: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(cents / 100);
  };

  const formatNumber = (num: number) => {
    return new Intl.NumberFormat("en-US").format(num);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
          <p className="text-muted-foreground">
            Welcome to your AI-powered command center
          </p>
        </div>
        <Button 
          variant="outline" 
          className="gap-2"
          onClick={() => quickInsightMutation.mutate({})}
          disabled={quickInsightMutation.isPending}
        >
          {quickInsightMutation.isPending ? (
            <RefreshCw className="h-4 w-4 animate-spin" />
          ) : (
            <Sparkles className="h-4 w-4" />
          )}
          Get AI Insight
        </Button>
      </div>

      {/* AI Insight Card */}
      {insight && (
        <Card className="border-primary/50 bg-primary/5">
          <CardContent className="pt-6">
            <div className="flex items-start gap-3">
              <div className="rounded-lg bg-primary/20 p-2">
                <MessageSquare className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="font-medium text-primary">AI Manager Insight</p>
                <p className="text-sm text-muted-foreground mt-1">{insight}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Tracks</CardTitle>
            <Music className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {statsLoading ? (
              <Skeleton className="h-8 w-20" />
            ) : (
              <>
                <div className="text-2xl font-bold">{stats?.totalTracks || 0}</div>
                <p className="text-xs text-muted-foreground">Releases in catalog</p>
              </>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Streams</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {statsLoading ? (
              <Skeleton className="h-8 w-20" />
            ) : (
              <>
                <div className="text-2xl font-bold">
                  {formatNumber(stats?.totalStreams || 0)}
                </div>
                <p className="text-xs text-muted-foreground">Lifetime plays</p>
              </>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {statsLoading ? (
              <Skeleton className="h-8 w-20" />
            ) : (
              <>
                <div className="text-2xl font-bold">
                  {formatCurrency(stats?.totalRevenue || 0)}
                </div>
                <p className="text-xs text-muted-foreground">Net earnings</p>
              </>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Campaigns</CardTitle>
            <Target className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {statsLoading ? (
              <Skeleton className="h-8 w-20" />
            ) : (
              <>
                <div className="text-2xl font-bold">{stats?.activeCampaigns || 0}</div>
                <p className="text-xs text-muted-foreground">Marketing efforts</p>
              </>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Charts */}
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Streaming Performance</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={mockStreamData}>
                  <defs>
                    <linearGradient id="colorStreams" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="oklch(0.65 0.28 300)" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="oklch(0.65 0.28 300)" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="oklch(0.25 0.04 280)" />
                  <XAxis dataKey="name" stroke="oklch(0.60 0.02 280)" />
                  <YAxis stroke="oklch(0.60 0.02 280)" />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: "oklch(0.14 0.025 280)", 
                      border: "1px solid oklch(0.25 0.04 280)",
                      borderRadius: "8px"
                    }}
                  />
                  <Area 
                    type="monotone" 
                    dataKey="streams" 
                    stroke="oklch(0.65 0.28 300)" 
                    fillOpacity={1} 
                    fill="url(#colorStreams)" 
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Revenue Trend</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={mockStreamData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="oklch(0.25 0.04 280)" />
                  <XAxis dataKey="name" stroke="oklch(0.60 0.02 280)" />
                  <YAxis stroke="oklch(0.60 0.02 280)" />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: "oklch(0.14 0.025 280)", 
                      border: "1px solid oklch(0.25 0.04 280)",
                      borderRadius: "8px"
                    }}
                    formatter={(value) => [`$${value}`, "Revenue"]}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="revenue" 
                    stroke="oklch(0.72 0.22 160)" 
                    strokeWidth={2}
                    dot={{ fill: "oklch(0.72 0.22 160)" }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle>Quick Actions</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <Button variant="outline" className="h-24 flex-col gap-2">
              <Music className="h-6 w-6 text-primary" />
              <span>New Release</span>
            </Button>
            <Button variant="outline" className="h-24 flex-col gap-2">
              <MessageSquare className="h-6 w-6 text-chart-3" />
              <span>Ask AI Manager</span>
            </Button>
            <Button variant="outline" className="h-24 flex-col gap-2">
              <Target className="h-6 w-6 text-chart-2" />
              <span>Create Campaign</span>
            </Button>
            <Button variant="outline" className="h-24 flex-col gap-2">
              <DollarSign className="h-6 w-6 text-accent" />
              <span>Log Revenue</span>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
