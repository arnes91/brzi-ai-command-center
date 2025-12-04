import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { 
  Music, 
  TrendingUp, 
  DollarSign, 
  Target, 
  MessageSquare,
  RefreshCw,
  Sparkles,
  Youtube,
  Users,
  Play,
  ExternalLink
} from "lucide-react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area, BarChart, Bar } from "recharts";
import { useState } from "react";
import { Link } from "wouter";

export default function Dashboard() {
  const { data: stats, isLoading: statsLoading } = trpc.dashboard.stats.useQuery();
  const { data: spotifyData, isLoading: spotifyLoading } = trpc.spotify.artistProfile.useQuery();
  const { data: youtubeData, isLoading: youtubeLoading } = trpc.youtube.channels.useQuery();
  
  const [insight, setInsight] = useState<string | null>(null);
  const quickInsightMutation = trpc.ai.quickInsight.useMutation({
    onSuccess: (data) => {
      setInsight(data.insight);
    },
  });

  const formatNumber = (num: number) => {
    if (num >= 1000000) return `${(num / 1000000).toFixed(1)}M`;
    if (num >= 1000) return `${(num / 1000).toFixed(1)}K`;
    return new Intl.NumberFormat("en-US").format(num);
  };

  const formatCurrency = (cents: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(cents / 100);
  };

  // Transform Spotify top tracks for chart
  const topTracksData = spotifyData?.topTracks?.map((track, idx) => ({
    name: track.name.length > 15 ? track.name.substring(0, 15) + '...' : track.name,
    popularity: track.popularity,
    index: idx + 1
  })) || [];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">
            Welcome back, Brzi! 
          </h1>
          <p className="text-muted-foreground">
            Your AI-powered music command center
          </p>
        </div>
        <Button 
          variant="outline" 
          className="gap-2 border-primary/50 hover:bg-primary/10"
          onClick={() => quickInsightMutation.mutate({})}
          disabled={quickInsightMutation.isPending}
        >
          {quickInsightMutation.isPending ? (
            <RefreshCw className="h-4 w-4 animate-spin" />
          ) : (
            <Sparkles className="h-4 w-4 text-primary" />
          )}
          Get AI Insight
        </Button>
      </div>

      {/* AI Insight Card */}
      {insight && (
        <Card className="border-primary/50 bg-gradient-to-r from-primary/10 to-accent/10">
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

      {/* Spotify Artist Card */}
      <Card className="overflow-hidden">
        <div className="flex flex-col md:flex-row">
          {spotifyLoading ? (
            <div className="p-6 flex items-center gap-4">
              <Skeleton className="h-24 w-24 rounded-full" />
              <div className="space-y-2">
                <Skeleton className="h-6 w-40" />
                <Skeleton className="h-4 w-32" />
              </div>
            </div>
          ) : spotifyData ? (
            <>
              <div className="p-6 flex items-center gap-4 md:border-r border-border">
                {spotifyData.imageUrl && (
                  <img 
                    src={spotifyData.imageUrl} 
                    alt={spotifyData.name}
                    className="h-24 w-24 rounded-full object-cover ring-2 ring-primary/50"
                  />
                )}
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-2xl font-bold">{spotifyData.name}</h2>
                    <Badge variant="secondary" className="bg-[#1DB954]/20 text-[#1DB954]">
                      Spotify Artist
                    </Badge>
                  </div>
                  <p className="text-muted-foreground">
                    {formatNumber(spotifyData.followers)} followers
                  </p>
                  <div className="flex gap-2 mt-2">
                    {spotifyData.genres?.slice(0, 3).map((genre) => (
                      <Badge key={genre} variant="outline" className="text-xs">
                        {genre}
                      </Badge>
                    ))}
                  </div>
                </div>
              </div>
              <div className="flex-1 p-6 grid grid-cols-3 gap-4">
                <div className="text-center">
                  <div className="text-2xl font-bold text-primary">{spotifyData.popularity}</div>
                  <div className="text-xs text-muted-foreground">Popularity</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-accent">{spotifyData.totalReleases}</div>
                  <div className="text-xs text-muted-foreground">Releases</div>
                </div>
                <div className="text-center">
                  <a 
                    href={spotifyData.spotifyUrl} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-[#1DB954] hover:underline"
                  >
                    <ExternalLink className="h-4 w-4" />
                    <span className="text-sm">Open Spotify</span>
                  </a>
                </div>
              </div>
            </>
          ) : (
            <div className="p-6 text-muted-foreground">Unable to load Spotify data</div>
          )}
        </div>
      </Card>

      {/* Stats Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card className="bg-gradient-to-br from-card to-primary/5">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Tracks</CardTitle>
            <Music className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            {statsLoading ? (
              <Skeleton className="h-8 w-20" />
            ) : (
              <>
                <div className="text-2xl font-bold">{stats?.totalTracks || 0}</div>
                <p className="text-xs text-muted-foreground">In your catalog</p>
              </>
            )}
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-card to-accent/5">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Spotify Followers</CardTitle>
            <Users className="h-4 w-4 text-[#1DB954]" />
          </CardHeader>
          <CardContent>
            {spotifyLoading ? (
              <Skeleton className="h-8 w-20" />
            ) : (
              <>
                <div className="text-2xl font-bold">
                  {formatNumber(spotifyData?.followers || 0)}
                </div>
                <p className="text-xs text-muted-foreground">On Spotify</p>
              </>
            )}
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-card to-destructive/5">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">YouTube Subs</CardTitle>
            <Youtube className="h-4 w-4 text-red-500" />
          </CardHeader>
          <CardContent>
            {youtubeLoading ? (
              <Skeleton className="h-8 w-20" />
            ) : (
              <>
                <div className="text-2xl font-bold">
                  {formatNumber(youtubeData?.totals?.totalSubscribers || 0)}
                </div>
                <p className="text-xs text-muted-foreground">Across channels</p>
              </>
            )}
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-card to-chart-3/5">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Views</CardTitle>
            <Play className="h-4 w-4 text-chart-3" />
          </CardHeader>
          <CardContent>
            {youtubeLoading ? (
              <Skeleton className="h-8 w-20" />
            ) : (
              <>
                <div className="text-2xl font-bold">
                  {formatNumber(youtubeData?.totals?.totalViews || 0)}
                </div>
                <p className="text-xs text-muted-foreground">YouTube views</p>
              </>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Charts Row */}
      <div className="grid gap-4 md:grid-cols-2">
        {/* Top Tracks Popularity */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-primary" />
              Top Tracks Popularity
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[300px]">
              {spotifyLoading ? (
                <div className="flex items-center justify-center h-full">
                  <RefreshCw className="h-8 w-8 animate-spin text-muted-foreground" />
                </div>
              ) : topTracksData.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={topTracksData} layout="vertical">
                    <CartesianGrid strokeDasharray="3 3" stroke="oklch(0.25 0.04 280)" />
                    <XAxis type="number" domain={[0, 100]} stroke="oklch(0.60 0.02 280)" />
                    <YAxis dataKey="name" type="category" width={120} stroke="oklch(0.60 0.02 280)" tick={{ fontSize: 12 }} />
                    <Tooltip 
                      contentStyle={{ 
                        backgroundColor: "oklch(0.14 0.025 280)", 
                        border: "1px solid oklch(0.25 0.04 280)",
                        borderRadius: "8px"
                      }}
                    />
                    <Bar 
                      dataKey="popularity" 
                      fill="oklch(0.65 0.28 300)" 
                      radius={[0, 4, 4, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="flex items-center justify-center h-full text-muted-foreground">
                  No track data available
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* YouTube Channels */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Youtube className="h-5 w-5 text-red-500" />
              YouTube Channels
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {youtubeLoading ? (
                <>
                  <Skeleton className="h-20 w-full" />
                  <Skeleton className="h-20 w-full" />
                </>
              ) : youtubeData?.channels?.map((channel) => (
                <div 
                  key={channel.id} 
                  className="flex items-center gap-4 p-4 rounded-lg bg-muted/50 hover:bg-muted transition-colors"
                >
                  <img 
                    src={channel.thumbnail} 
                    alt={channel.name}
                    className="h-12 w-12 rounded-full"
                  />
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <span className="font-medium">{channel.name}</span>
                      <Badge variant="outline" className="text-xs">
                        {channel.type === 'music' ? 'Music' : 'AI/Tech'}
                      </Badge>
                    </div>
                    <div className="flex gap-4 text-sm text-muted-foreground mt-1">
                      <span>{formatNumber(channel.subscribers)} subs</span>
                      <span>{formatNumber(channel.totalViews)} views</span>
                      <span>{channel.videoCount} videos</span>
                    </div>
                  </div>
                </div>
              ))}
              {!youtubeLoading && (!youtubeData?.channels || youtubeData.channels.length === 0) && (
                <div className="text-center text-muted-foreground py-8">
                  No YouTube channel data available
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent Releases */}
      {spotifyData?.recentReleases && spotifyData.recentReleases.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Music className="h-5 w-5 text-primary" />
              Recent Releases
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 md:grid-cols-5">
              {spotifyData.recentReleases.map((release) => (
                <a 
                  key={release.id}
                  href={release.spotifyUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group"
                >
                  <div className="aspect-square rounded-lg overflow-hidden mb-2">
                    {release.imageUrl ? (
                      <img 
                        src={release.imageUrl} 
                        alt={release.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                      />
                    ) : (
                      <div className="w-full h-full bg-muted flex items-center justify-center">
                        <Music className="h-8 w-8 text-muted-foreground" />
                      </div>
                    )}
                  </div>
                  <p className="font-medium text-sm truncate group-hover:text-primary transition-colors">
                    {release.name}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {release.type} • {release.releaseDate}
                  </p>
                </a>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle>Quick Actions</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <Link href="/releases">
              <Button variant="outline" className="w-full h-24 flex-col gap-2 hover:border-primary hover:bg-primary/5">
                <Music className="h-6 w-6 text-primary" />
                <span>New Release</span>
              </Button>
            </Link>
            <Link href="/ai-manager">
              <Button variant="outline" className="w-full h-24 flex-col gap-2 hover:border-chart-3 hover:bg-chart-3/5">
                <MessageSquare className="h-6 w-6 text-chart-3" />
                <span>Ask AI Manager</span>
              </Button>
            </Link>
            <Link href="/marketing">
              <Button variant="outline" className="w-full h-24 flex-col gap-2 hover:border-chart-2 hover:bg-chart-2/5">
                <Target className="h-6 w-6 text-chart-2" />
                <span>Create Campaign</span>
              </Button>
            </Link>
            <Link href="/revenue">
              <Button variant="outline" className="w-full h-24 flex-col gap-2 hover:border-accent hover:bg-accent/5">
                <DollarSign className="h-6 w-6 text-accent" />
                <span>Log Revenue</span>
              </Button>
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
