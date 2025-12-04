import { describe, expect, it } from "vitest";

/**
 * Tests to validate that the Spotify and YouTube API credentials are correctly set
 * and can authenticate with their respective services.
 */

describe("API Credentials Validation", () => {
  describe("Spotify API", () => {
    it("should have SPOTIFY_CLIENT_ID set", () => {
      expect(process.env.SPOTIFY_CLIENT_ID).toBeDefined();
      expect(process.env.SPOTIFY_CLIENT_ID).not.toBe("");
    });

    it("should have SPOTIFY_CLIENT_SECRET set", () => {
      expect(process.env.SPOTIFY_CLIENT_SECRET).toBeDefined();
      expect(process.env.SPOTIFY_CLIENT_SECRET).not.toBe("");
    });

    it("should be able to get Spotify access token", async () => {
      const clientId = process.env.SPOTIFY_CLIENT_ID;
      const clientSecret = process.env.SPOTIFY_CLIENT_SECRET;

      if (!clientId || !clientSecret) {
        console.warn("Spotify credentials not set, skipping API test");
        return;
      }

      const response = await fetch("https://accounts.spotify.com/api/token", {
        method: "POST",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
          Authorization: `Basic ${Buffer.from(`${clientId}:${clientSecret}`).toString("base64")}`,
        },
        body: "grant_type=client_credentials",
      });

      const data = await response.json();
      
      expect(response.ok).toBe(true);
      expect(data.access_token).toBeDefined();
      expect(data.token_type).toBe("Bearer");
    });
  });

  describe("YouTube API", () => {
    it("should have YOUTUBE_API_KEY set", () => {
      expect(process.env.YOUTUBE_API_KEY).toBeDefined();
      expect(process.env.YOUTUBE_API_KEY).not.toBe("");
    });

    it("should be able to fetch YouTube channel data", async () => {
      const apiKey = process.env.YOUTUBE_API_KEY;

      if (!apiKey) {
        console.warn("YouTube API key not set, skipping API test");
        return;
      }

      // Test with a known channel handle (@brziarzi)
      const response = await fetch(
        `https://www.googleapis.com/youtube/v3/channels?part=snippet,statistics&forHandle=brziarzi&key=${apiKey}`
      );

      const data = await response.json();
      
      // Check if the API call was successful (even if no items found)
      expect(response.ok).toBe(true);
      expect(data.kind).toBe("youtube#channelListResponse");
    });
  });
});
