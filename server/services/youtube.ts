/**
 * YouTube Data API v3 Service
 * Handles fetching channel and video data from YouTube
 */

const YOUTUBE_API_BASE = "https://www.googleapis.com/youtube/v3";

// Brzi's YouTube channel handles
export const YOUTUBE_CHANNELS = {
  brziArzi: "@brziarzi", // Music channel
  brziAi: "@brziai", // AI/Tutorials channel
};

interface YouTubeChannel {
  id: string;
  snippet: {
    title: string;
    description: string;
    customUrl: string;
    publishedAt: string;
    thumbnails: {
      default: { url: string };
      medium: { url: string };
      high: { url: string };
    };
    country?: string;
  };
  statistics: {
    viewCount: string;
    subscriberCount: string;
    hiddenSubscriberCount: boolean;
    videoCount: string;
  };
  contentDetails?: {
    relatedPlaylists: {
      uploads: string;
    };
  };
}

interface YouTubeVideo {
  id: string;
  snippet: {
    publishedAt: string;
    title: string;
    description: string;
    thumbnails: {
      default: { url: string };
      medium: { url: string };
      high: { url: string };
      maxres?: { url: string };
    };
    channelId: string;
    channelTitle: string;
  };
  statistics?: {
    viewCount: string;
    likeCount: string;
    commentCount: string;
  };
  contentDetails?: {
    duration: string;
  };
}

interface YouTubePlaylistItem {
  id: string;
  snippet: {
    publishedAt: string;
    title: string;
    description: string;
    thumbnails: {
      default: { url: string };
      medium: { url: string };
      high: { url: string };
    };
    resourceId: {
      videoId: string;
    };
  };
}

/**
 * Make request to YouTube API
 */
async function youtubeFetch<T>(endpoint: string, params: Record<string, string> = {}): Promise<T> {
  const apiKey = process.env.YOUTUBE_API_KEY;
  
  if (!apiKey) {
    throw new Error("YouTube API key not configured");
  }

  const searchParams = new URLSearchParams({
    ...params,
    key: apiKey,
  });

  const response = await fetch(`${YOUTUBE_API_BASE}${endpoint}?${searchParams}`);

  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(`YouTube API error: ${response.statusText} - ${JSON.stringify(error)}`);
  }

  return response.json();
}

/**
 * Get channel by handle (e.g., @brziarzi)
 */
export async function getChannelByHandle(handle: string): Promise<YouTubeChannel | null> {
  const cleanHandle = handle.startsWith("@") ? handle.slice(1) : handle;
  
  const response = await youtubeFetch<{ items: YouTubeChannel[] }>("/channels", {
    part: "snippet,statistics,contentDetails",
    forHandle: cleanHandle,
  });

  return response.items?.[0] || null;
}

/**
 * Get channel by ID
 */
export async function getChannelById(channelId: string): Promise<YouTubeChannel | null> {
  const response = await youtubeFetch<{ items: YouTubeChannel[] }>("/channels", {
    part: "snippet,statistics,contentDetails",
    id: channelId,
  });

  return response.items?.[0] || null;
}

/**
 * Get recent videos from a channel's uploads playlist
 */
export async function getChannelVideos(
  uploadsPlaylistId: string,
  maxResults: number = 10
): Promise<YouTubePlaylistItem[]> {
  const response = await youtubeFetch<{ items: YouTubePlaylistItem[] }>("/playlistItems", {
    part: "snippet",
    playlistId: uploadsPlaylistId,
    maxResults: maxResults.toString(),
  });

  return response.items || [];
}

/**
 * Get video details including statistics
 */
export async function getVideoDetails(videoIds: string[]): Promise<YouTubeVideo[]> {
  if (videoIds.length === 0) return [];

  const response = await youtubeFetch<{ items: YouTubeVideo[] }>("/videos", {
    part: "snippet,statistics,contentDetails",
    id: videoIds.join(","),
  });

  return response.items || [];
}

/**
 * Search for videos
 */
export async function searchVideos(
  query: string,
  channelId?: string,
  maxResults: number = 10
): Promise<{ videoId: string; title: string; thumbnail: string }[]> {
  const params: Record<string, string> = {
    part: "snippet",
    q: query,
    type: "video",
    maxResults: maxResults.toString(),
    order: "relevance",
  };

  if (channelId) {
    params.channelId = channelId;
  }

  const response = await youtubeFetch<{
    items: {
      id: { videoId: string };
      snippet: { title: string; thumbnails: { medium: { url: string } } };
    }[];
  }>("/search", params);

  return (response.items || []).map((item) => ({
    videoId: item.id.videoId,
    title: item.snippet.title,
    thumbnail: item.snippet.thumbnails.medium.url,
  }));
}

/**
 * Get aggregated stats for both Brzi channels
 */
export async function getBrziChannelStats() {
  try {
    const [brziArziChannel, brziAiChannel] = await Promise.all([
      getChannelByHandle(YOUTUBE_CHANNELS.brziArzi),
      getChannelByHandle(YOUTUBE_CHANNELS.brziAi),
    ]);

    const channels = [];

    if (brziArziChannel) {
      // Get recent videos for Brzi Arzi
      const uploadsPlaylistId = brziArziChannel.contentDetails?.relatedPlaylists.uploads;
      let recentVideos: YouTubePlaylistItem[] = [];
      let videoDetails: YouTubeVideo[] = [];

      if (uploadsPlaylistId) {
        recentVideos = await getChannelVideos(uploadsPlaylistId, 5);
        const videoIds = recentVideos.map((v) => v.snippet.resourceId.videoId);
        videoDetails = await getVideoDetails(videoIds);
      }

      channels.push({
        handle: YOUTUBE_CHANNELS.brziArzi,
        id: brziArziChannel.id,
        name: brziArziChannel.snippet.title,
        description: brziArziChannel.snippet.description,
        customUrl: brziArziChannel.snippet.customUrl,
        thumbnail: brziArziChannel.snippet.thumbnails.high.url,
        subscribers: parseInt(brziArziChannel.statistics.subscriberCount) || 0,
        totalViews: parseInt(brziArziChannel.statistics.viewCount) || 0,
        videoCount: parseInt(brziArziChannel.statistics.videoCount) || 0,
        type: "music" as const,
        recentVideos: videoDetails.map((video) => ({
          id: video.id,
          title: video.snippet.title,
          thumbnail: video.snippet.thumbnails.high?.url || video.snippet.thumbnails.medium.url,
          views: parseInt(video.statistics?.viewCount || "0"),
          likes: parseInt(video.statistics?.likeCount || "0"),
          comments: parseInt(video.statistics?.commentCount || "0"),
          publishedAt: video.snippet.publishedAt,
          duration: video.contentDetails?.duration || "",
        })),
      });
    }

    if (brziAiChannel) {
      // Get recent videos for Brzi AI
      const uploadsPlaylistId = brziAiChannel.contentDetails?.relatedPlaylists.uploads;
      let recentVideos: YouTubePlaylistItem[] = [];
      let videoDetails: YouTubeVideo[] = [];

      if (uploadsPlaylistId) {
        recentVideos = await getChannelVideos(uploadsPlaylistId, 5);
        const videoIds = recentVideos.map((v) => v.snippet.resourceId.videoId);
        videoDetails = await getVideoDetails(videoIds);
      }

      channels.push({
        handle: YOUTUBE_CHANNELS.brziAi,
        id: brziAiChannel.id,
        name: brziAiChannel.snippet.title,
        description: brziAiChannel.snippet.description,
        customUrl: brziAiChannel.snippet.customUrl,
        thumbnail: brziAiChannel.snippet.thumbnails.high.url,
        subscribers: parseInt(brziAiChannel.statistics.subscriberCount) || 0,
        totalViews: parseInt(brziAiChannel.statistics.viewCount) || 0,
        videoCount: parseInt(brziAiChannel.statistics.videoCount) || 0,
        type: "ai" as const,
        recentVideos: videoDetails.map((video) => ({
          id: video.id,
          title: video.snippet.title,
          thumbnail: video.snippet.thumbnails.high?.url || video.snippet.thumbnails.medium.url,
          views: parseInt(video.statistics?.viewCount || "0"),
          likes: parseInt(video.statistics?.likeCount || "0"),
          comments: parseInt(video.statistics?.commentCount || "0"),
          publishedAt: video.snippet.publishedAt,
          duration: video.contentDetails?.duration || "",
        })),
      });
    }

    // Calculate totals
    const totals = {
      totalSubscribers: channels.reduce((sum, ch) => sum + ch.subscribers, 0),
      totalViews: channels.reduce((sum, ch) => sum + ch.totalViews, 0),
      totalVideos: channels.reduce((sum, ch) => sum + ch.videoCount, 0),
    };

    return {
      channels,
      totals,
    };
  } catch (error) {
    console.error("Error fetching YouTube channel stats:", error);
    throw error;
  }
}
