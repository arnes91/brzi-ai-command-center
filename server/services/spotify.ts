/**
 * Spotify API Service
 * Handles authentication and data fetching from Spotify Web API
 */

const SPOTIFY_API_BASE = "https://api.spotify.com/v1";
const SPOTIFY_TOKEN_URL = "https://accounts.spotify.com/api/token";

// Brzi Arzi's Spotify Artist ID
export const BRZI_ARZI_ARTIST_ID = "7ATJUlhB74YW6Gp1oPv6Fm";

interface SpotifyToken {
  access_token: string;
  token_type: string;
  expires_in: number;
}

interface SpotifyArtist {
  id: string;
  name: string;
  popularity: number;
  followers: { total: number };
  genres: string[];
  images: { url: string; height: number; width: number }[];
  external_urls: { spotify: string };
}

interface SpotifyTrack {
  id: string;
  name: string;
  popularity: number;
  duration_ms: number;
  explicit: boolean;
  preview_url: string | null;
  external_urls: { spotify: string };
  album: {
    id: string;
    name: string;
    release_date: string;
    images: { url: string; height: number; width: number }[];
  };
}

interface SpotifyAlbum {
  id: string;
  name: string;
  album_type: string;
  release_date: string;
  total_tracks: number;
  images: { url: string; height: number; width: number }[];
  external_urls: { spotify: string };
}

// Token cache
let cachedToken: { token: string; expiresAt: number } | null = null;

/**
 * Get Spotify access token using Client Credentials flow
 */
export async function getSpotifyAccessToken(): Promise<string> {
  // Return cached token if still valid
  if (cachedToken && Date.now() < cachedToken.expiresAt) {
    return cachedToken.token;
  }

  const clientId = process.env.SPOTIFY_CLIENT_ID;
  const clientSecret = process.env.SPOTIFY_CLIENT_SECRET;

  if (!clientId || !clientSecret) {
    throw new Error("Spotify credentials not configured");
  }

  const response = await fetch(SPOTIFY_TOKEN_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
      Authorization: `Basic ${Buffer.from(`${clientId}:${clientSecret}`).toString("base64")}`,
    },
    body: "grant_type=client_credentials",
  });

  if (!response.ok) {
    throw new Error(`Failed to get Spotify token: ${response.statusText}`);
  }

  const data: SpotifyToken = await response.json();
  
  // Cache token with 5 minute buffer before expiry
  cachedToken = {
    token: data.access_token,
    expiresAt: Date.now() + (data.expires_in - 300) * 1000,
  };

  return data.access_token;
}

/**
 * Make authenticated request to Spotify API
 */
async function spotifyFetch<T>(endpoint: string): Promise<T> {
  const token = await getSpotifyAccessToken();
  
  const response = await fetch(`${SPOTIFY_API_BASE}${endpoint}`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (!response.ok) {
    throw new Error(`Spotify API error: ${response.statusText}`);
  }

  return response.json();
}

/**
 * Get artist profile data
 */
export async function getArtistProfile(artistId: string = BRZI_ARZI_ARTIST_ID): Promise<SpotifyArtist> {
  return spotifyFetch<SpotifyArtist>(`/artists/${artistId}`);
}

/**
 * Get artist's top tracks
 */
export async function getArtistTopTracks(
  artistId: string = BRZI_ARZI_ARTIST_ID,
  market: string = "US"
): Promise<{ tracks: SpotifyTrack[] }> {
  return spotifyFetch<{ tracks: SpotifyTrack[] }>(`/artists/${artistId}/top-tracks?market=${market}`);
}

/**
 * Get artist's albums
 */
export async function getArtistAlbums(
  artistId: string = BRZI_ARZI_ARTIST_ID,
  limit: number = 50
): Promise<{ items: SpotifyAlbum[]; total: number }> {
  return spotifyFetch<{ items: SpotifyAlbum[]; total: number }>(
    `/artists/${artistId}/albums?include_groups=album,single,ep&limit=${limit}`
  );
}

/**
 * Get related artists
 */
export async function getRelatedArtists(
  artistId: string = BRZI_ARZI_ARTIST_ID
): Promise<{ artists: SpotifyArtist[] }> {
  return spotifyFetch<{ artists: SpotifyArtist[] }>(`/artists/${artistId}/related-artists`);
}

/**
 * Search for tracks, artists, or albums
 */
export async function searchSpotify(
  query: string,
  type: "track" | "artist" | "album" = "track",
  limit: number = 20
): Promise<unknown> {
  return spotifyFetch(`/search?q=${encodeURIComponent(query)}&type=${type}&limit=${limit}`);
}

/**
 * Get aggregated artist stats for dashboard
 */
export async function getArtistDashboardStats(artistId: string = BRZI_ARZI_ARTIST_ID) {
  try {
    const [artist, topTracks, albums] = await Promise.all([
      getArtistProfile(artistId),
      getArtistTopTracks(artistId),
      getArtistAlbums(artistId),
    ]);

    return {
      name: artist.name,
      followers: artist.followers.total,
      popularity: artist.popularity,
      genres: artist.genres,
      imageUrl: artist.images[0]?.url || null,
      spotifyUrl: artist.external_urls.spotify,
      totalTracks: albums.items.reduce((sum, album) => sum + album.total_tracks, 0),
      totalReleases: albums.total,
      topTracks: topTracks.tracks.slice(0, 5).map((track) => ({
        id: track.id,
        name: track.name,
        popularity: track.popularity,
        albumName: track.album.name,
        releaseDate: track.album.release_date,
        previewUrl: track.preview_url,
        spotifyUrl: track.external_urls.spotify,
        albumArt: track.album.images[0]?.url || null,
      })),
      recentReleases: albums.items.slice(0, 5).map((album) => ({
        id: album.id,
        name: album.name,
        type: album.album_type,
        releaseDate: album.release_date,
        totalTracks: album.total_tracks,
        imageUrl: album.images[0]?.url || null,
        spotifyUrl: album.external_urls.spotify,
      })),
    };
  } catch (error) {
    console.error("Error fetching Spotify dashboard stats:", error);
    throw error;
  }
}
