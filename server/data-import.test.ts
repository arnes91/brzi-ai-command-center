import { describe, expect, it } from "vitest";
import { 
  parseDelimitedFile, 
  detectSourceType, 
  mapDistroKidRow, 
  mapSpotifyArtistsRow, 
  mapYouTubeRow,
  detectDelimiter,
  normalizeLineEndings
} from "./services/fileParser";

// Sample DistroKid TSV content
const distrokidSample = `Reporting Date\tSale Month\tStore\tArtist\tTitle\tISRC\tUPC\tQuantity\tEarnings (USD)
2024-01-15\t2023-12\tSpotify\tBrzi Arzi\tGLITCH WAIFU\tUSRC12345678\t123456789012\t1500\t4.50
2024-01-15\t2023-12\tApple Music\tBrzi Arzi\tCyberpunk Dreams\tUSRC12345679\t123456789013\t800\t2.40`;

// Sample Spotify for Artists CSV content
const spotifySample = `Date,Streams,Listeners,Followers,Saves
2024-01-01,1500,450,137,25
2024-01-02,1650,480,138,30`;

// Sample YouTube Studio CSV content
const youtubeSample = `Date,Views,Watch time (hours),Subscribers,Revenue (USD)
2024-01-01,500,25.5,5,1.25
2024-01-02,650,32.0,8,1.75`;

describe("File Parser Utilities", () => {
  describe("normalizeLineEndings", () => {
    it("normalizes Windows line endings", () => {
      const result = normalizeLineEndings("line1\r\nline2\r\n");
      expect(result).toBe("line1\nline2\n");
    });

    it("normalizes old Mac line endings", () => {
      const result = normalizeLineEndings("line1\rline2\r");
      expect(result).toBe("line1\nline2\n");
    });
  });

  describe("detectDelimiter", () => {
    it("detects tab delimiter", () => {
      const result = detectDelimiter("col1\tcol2\tcol3");
      expect(result).toBe("\t");
    });

    it("detects comma delimiter", () => {
      const result = detectDelimiter("col1,col2,col3");
      expect(result).toBe(",");
    });
  });
});

describe("detectSourceType", () => {
  it("detects DistroKid format from headers", () => {
    const result = detectSourceType(["Reporting Date", "Sale Month", "Store", "Artist", "Title", "ISRC", "UPC", "Quantity", "Earnings (USD)"]);
    expect(result).toBe("distrokid");
  });

  it("detects Spotify for Artists format from headers", () => {
    const result = detectSourceType(["Date", "Streams", "Listeners", "Followers", "Saves"]);
    expect(result).toBe("spotify_artists");
  });

  it("detects YouTube Studio format from headers", () => {
    const result = detectSourceType(["Date", "Views", "Watch time (hours)", "Subscribers", "Revenue (USD)"]);
    expect(result).toBe("youtube");
  });

  it("returns unknown for unrecognized format", () => {
    const result = detectSourceType(["Column1", "Column2", "Column3"]);
    expect(result).toBe("unknown");
  });
});

describe("parseDelimitedFile", () => {
  it("parses TSV content correctly", () => {
    const result = parseDelimitedFile(distrokidSample);
    expect(result.headers).toContain("Reporting Date");
    expect(result.headers).toContain("Earnings (USD)");
    expect(result.rowCount).toBe(2);
    expect(result.delimiter).toBe("\t");
  });

  it("parses CSV content correctly", () => {
    const result = parseDelimitedFile(spotifySample);
    expect(result.headers).toContain("Streams");
    expect(result.rowCount).toBe(2);
    expect(result.delimiter).toBe(",");
  });

  it("returns parsed rows with correct values", () => {
    const result = parseDelimitedFile(distrokidSample);
    expect(result.rows.length).toBe(2);
    expect(result.rows[0]["Artist"]).toBe("Brzi Arzi");
    expect(result.rows[0]["Title"]).toBe("GLITCH WAIFU");
  });

  it("handles empty file content", () => {
    const result = parseDelimitedFile("");
    expect(result.rowCount).toBe(0);
    expect(result.headers.length).toBe(0);
  });

  it("handles file with only headers", () => {
    const result = parseDelimitedFile("Column1,Column2,Column3");
    expect(result.rowCount).toBe(0);
    expect(result.headers.length).toBe(3);
  });

  it("handles empty lines and whitespace lines correctly", () => {
    const content = "header1,header2\nvalue1,value2\n\n  \nvalue3,value4";
    const result = parseDelimitedFile(content);
    expect(result.rowCount).toBe(4);
    expect(result.rows[1]["header1"]).toBe("");
    expect(result.rows[1]["header2"]).toBe("");
    expect(result.rows[2]["header1"]).toBe("");
    expect(result.rows[2]["header2"]).toBe("");
    expect(result.rows[3]["header1"]).toBe("value3");
  });
});

describe("mapDistroKidRow", () => {
  it("maps DistroKid row correctly", () => {
    const row = {
      "Reporting Date": "2024-01-15",
      "Sale Month": "2023-12",
      "Store": "Spotify",
      "Artist": "Brzi Arzi",
      "Title": "GLITCH WAIFU",
      "ISRC": "USRC12345678",
      "UPC": "123456789012",
      "Quantity": "1500",
      "Earnings (USD)": "4.50"
    };
    const result = mapDistroKidRow(row);
    
    expect(result.store).toBe("Spotify");
    expect(result.artist).toBe("Brzi Arzi");
    expect(result.title).toBe("GLITCH WAIFU");
    expect(result.isrc).toBe("USRC12345678");
    expect(result.quantity).toBe(1500);
    expect(result.earningsCents).toBe(450); // $4.50 = 450 cents
  });

  it("handles missing values gracefully", () => {
    const row = {
      "Store": "Spotify",
      "Artist": "",
      "Title": "Track Name"
    };
    const result = mapDistroKidRow(row);
    
    expect(result.store).toBe("Spotify");
    expect(result.artist).toBe("");
    expect(result.title).toBe("Track Name");
  });
});

describe("mapSpotifyArtistsRow", () => {
  it("maps Spotify for Artists row correctly", () => {
    const row = {
      "Date": "2024-01-01",
      "Streams": "1500",
      "Listeners": "450",
      "Followers": "137",
      "Saves": "25"
    };
    const result = mapSpotifyArtistsRow(row);
    
    expect(result.streams).toBe(1500);
    expect(result.listeners).toBe(450);
    expect(result.saves).toBe(25);
  });
});

describe("mapYouTubeRow", () => {
  it("maps YouTube Studio row correctly", () => {
    const row = {
      "Date": "2024-01-01",
      "Views": "500",
      "Watch time (hours)": "25.5",
      "Subscribers": "5",
      "Revenue (USD)": "1.25"
    };
    const result = mapYouTubeRow(row);
    
    expect(result.views).toBe(500);
    expect(result.watchTimeMinutes).toBe(1530); // 25.5 hours = 1530 minutes
    expect(result.subscribers).toBe(5);
    expect(result.estimatedRevenueCents).toBe(125); // $1.25 = 125 cents
  });
});
