import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  TrendingUp, 
  TrendingDown,
  Music,
  Globe,
  Zap,
  ExternalLink
} from "lucide-react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";

// Mock trending data - in production this would come from APIs
const trendingGenres = [
  { name: "Afrobeats", growth: 45, color: "oklch(0.65 0.28 300)" },
  { name: "Phonk", growth: 38, color: "oklch(0.72 0.22 160)" },
  { name: "Latin Pop", growth: 32, color: "oklch(0.78 0.20 70)" },
  { name: "K-Pop", growth: 28, color: "oklch(0.55 0.22 200)" },
  { name: "Lo-Fi", growth: 22, color: "oklch(0.60 0.24 25)" },
];

const platformData = [
  { name: "Spotify", value: 45, color: "#1DB954" },
  { name: "Apple Music", value: 25, color: "#FA243C" },
  { name: "YouTube Music", value: 20, color: "#FF0000" },
  { name: "Amazon", value: 10, color: "#FF9900" },
];

const weeklyTrends = [
  { week: "W1", streams: 12000, saves: 450 },
  { week: "W2", streams: 15000, saves: 520 },
  { week: "W3", streams: 14500, saves: 480 },
  { week: "W4", streams: 18000, saves: 620 },
];

const industryNews = [
  {
    title: "Spotify Raises Premium Prices in Select Markets",
    source: "Music Business Worldwide",
    time: "2 hours ago",
    impact: "neutral",
  },
  {
    title: "TikTok Sound-On Feature Drives 40% More Streams",
    source: "Billboard",
    time: "5 hours ago",
    impact: "positive",
  },
  {
    title: "AI-Generated Music Debate Continues at Industry Summit",
    source: "Rolling Stone",
    time: "1 day ago",
    impact: "neutral",
  },
];

export default function Trends() {
  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Trends</h1>
        <p className="text-muted-foreground">
          Industry insights and market analysis
        </p>
      </div>

      {/* Quick Stats */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-2">
              <TrendingUp className="h-4 w-4 text-accent" />
              <span className="text-sm text-muted-foreground">Top Genre</span>
            </div>
            <p className="text-2xl font-bold mt-2">Afrobeats</p>
            <p className="text-xs text-accent">+45% growth</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-2">
              <Globe className="h-4 w-4 text-primary" />
              <span className="text-sm text-muted-foreground">Hot Market</span>
            </div>
            <p className="text-2xl font-bold mt-2">Brazil</p>
            <p className="text-xs text-primary">Fastest growing</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-2">
              <Music className="h-4 w-4 text-chart-3" />
              <span className="text-sm text-muted-foreground">Avg. Song Length</span>
            </div>
            <p className="text-2xl font-bold mt-2">2:45</p>
            <p className="text-xs text-muted-foreground">Trending shorter</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-2">
              <Zap className="h-4 w-4 text-chart-3" />
              <span className="text-sm text-muted-foreground">Viral Platform</span>
            </div>
            <p className="text-2xl font-bold mt-2">TikTok</p>
            <p className="text-xs text-chart-3">Best discovery</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {/* Trending Genres */}
        <Card>
          <CardHeader>
            <CardTitle>Trending Genres</CardTitle>
            <CardDescription>Year-over-year growth rates</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {trendingGenres.map((genre) => (
                <div key={genre.name} className="flex items-center gap-4">
                  <div className="w-24 font-medium">{genre.name}</div>
                  <div className="flex-1">
                    <div className="h-2 rounded-full bg-secondary overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all"
                        style={{
                          width: `${(genre.growth / 50) * 100}%`,
                          backgroundColor: genre.color,
                        }}
                      />
                    </div>
                  </div>
                  <div className="w-16 text-right">
                    <span className="text-accent font-medium">+{genre.growth}%</span>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Platform Distribution */}
        <Card>
          <CardHeader>
            <CardTitle>Platform Distribution</CardTitle>
            <CardDescription>Where listeners are streaming</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[200px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={platformData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {platformData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "oklch(0.14 0.025 280)",
                      border: "1px solid oklch(0.25 0.04 280)",
                      borderRadius: "8px",
                    }}
                    formatter={(value) => [`${value}%`, "Share"]}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="flex flex-wrap justify-center gap-4 mt-4">
              {platformData.map((platform) => (
                <div key={platform.name} className="flex items-center gap-2">
                  <div
                    className="w-3 h-3 rounded-full"
                    style={{ backgroundColor: platform.color }}
                  />
                  <span className="text-sm">{platform.name}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Weekly Performance */}
      <Card>
        <CardHeader>
          <CardTitle>Weekly Performance Trend</CardTitle>
          <CardDescription>Your streams and saves over the past month</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={weeklyTrends}>
                <CartesianGrid strokeDasharray="3 3" stroke="oklch(0.25 0.04 280)" />
                <XAxis dataKey="week" stroke="oklch(0.60 0.02 280)" />
                <YAxis yAxisId="left" stroke="oklch(0.60 0.02 280)" />
                <YAxis yAxisId="right" orientation="right" stroke="oklch(0.60 0.02 280)" />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "oklch(0.14 0.025 280)",
                    border: "1px solid oklch(0.25 0.04 280)",
                    borderRadius: "8px",
                  }}
                />
                <Line
                  yAxisId="left"
                  type="monotone"
                  dataKey="streams"
                  stroke="oklch(0.65 0.28 300)"
                  strokeWidth={2}
                  dot={{ fill: "oklch(0.65 0.28 300)" }}
                  name="Streams"
                />
                <Line
                  yAxisId="right"
                  type="monotone"
                  dataKey="saves"
                  stroke="oklch(0.72 0.22 160)"
                  strokeWidth={2}
                  dot={{ fill: "oklch(0.72 0.22 160)" }}
                  name="Saves"
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      {/* Industry News */}
      <Card>
        <CardHeader>
          <CardTitle>Industry News</CardTitle>
          <CardDescription>Latest updates from the music industry</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {industryNews.map((news, index) => (
              <div
                key={index}
                className="flex items-start justify-between p-4 rounded-lg border bg-card hover:bg-secondary/50 transition-colors"
              >
                <div className="space-y-1">
                  <h4 className="font-medium">{news.title}</h4>
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <span>{news.source}</span>
                    <span>•</span>
                    <span>{news.time}</span>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {news.impact === "positive" ? (
                    <Badge className="bg-accent text-accent-foreground">
                      <TrendingUp className="h-3 w-3 mr-1" />
                      Positive
                    </Badge>
                  ) : news.impact === "negative" ? (
                    <Badge variant="destructive">
                      <TrendingDown className="h-3 w-3 mr-1" />
                      Negative
                    </Badge>
                  ) : (
                    <Badge variant="secondary">Neutral</Badge>
                  )}
                  <Button size="icon" variant="ghost">
                    <ExternalLink className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
