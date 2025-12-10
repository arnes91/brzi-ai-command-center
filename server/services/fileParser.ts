/**
 * File Parser Service
 * Handles parsing of TSV/CSV files from DistroKid, Spotify, and YouTube
 */

export interface ParsedRow {
  [key: string]: string;
}

export interface ParseResult {
  headers: string[];
  rows: ParsedRow[];
  delimiter: string;
  rowCount: number;
}

/**
 * Detect delimiter (tab or comma) from file content
 */
export function detectDelimiter(content: string): string {
  const firstLine = content.split(/[\r\n]+/)[0] || "";
  const tabCount = (firstLine.match(/\t/g) || []).length;
  const commaCount = (firstLine.match(/,/g) || []).length;
  return tabCount > commaCount ? "\t" : ",";
}

/**
 * Normalize line endings (handle DOS \r, Unix \n, Windows \r\n)
 */
export function normalizeLineEndings(content: string): string {
  return content.replace(/\r\n/g, "\n").replace(/\r/g, "\n");
}

/**
 * Parse CSV/TSV content into structured data
 */
export function parseDelimitedFile(content: string): ParseResult {
  const normalized = normalizeLineEndings(content);
  const delimiter = detectDelimiter(normalized);
  const lines = normalized.split("\n");

  if (lines.length === 0 || (lines.length === 1 && lines[0] === '')) {
    return { headers: [], rows: [], delimiter, rowCount: 0 };
  }
  
  // Parse headers
  const headers = parseCSVLine(lines[0], delimiter);
  
  // Parse data rows
  const rows: ParsedRow[] = [];
  for (let i = 1; i < lines.length; i++) {
    const values = parseCSVLine(lines[i], delimiter);
    const row: ParsedRow = {};
    headers.forEach((header, index) => {
      row[header] = values[index] || "";
    });
    rows.push(row);
  }
  
  return { headers, rows, delimiter, rowCount: rows.length };
}

/**
 * Parse a single CSV/TSV line, handling quoted values
 */
function parseCSVLine(line: string, delimiter: string): string[] {
  const result: string[] = [];
  let current = "";
  let inQuotes = false;
  
  for (let i = 0; i < line.length; i++) {
    const char = line[i];
    
    if (char === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (char === delimiter && !inQuotes) {
      result.push(current.trim());
      current = "";
    } else {
      current += char;
    }
  }
  result.push(current.trim());
  
  return result;
}

/**
 * Map DistroKid columns to our schema
 */
export interface DistroKidRow {
  reportingDate?: Date;
  saleMonth?: string;
  store?: string;
  country?: string;
  artist?: string;
  title?: string;
  isrc?: string;
  upc?: string;
  quantity?: number;
  earningsCents?: number;
}

export function mapDistroKidRow(row: ParsedRow): DistroKidRow {
  // Common DistroKid column names (case-insensitive matching)
  const findColumn = (names: string[]): string => {
    for (const name of names) {
      const key = Object.keys(row).find(k => k.toLowerCase().includes(name.toLowerCase()));
      if (key) return row[key];
    }
    return "";
  };
  
  const earnings = parseFloat(findColumn(["earnings", "royalty", "amount", "revenue"])) || 0;
  
  return {
    reportingDate: parseDate(findColumn(["reporting date", "report date", "date"])),
    saleMonth: findColumn(["sale month", "month", "period"]),
    store: findColumn(["store", "service", "platform", "dsp"]),
    country: findColumn(["country", "territory", "region"]),
    artist: findColumn(["artist", "artist name"]),
    title: findColumn(["title", "song", "track", "song title", "track name"]),
    isrc: findColumn(["isrc"]),
    upc: findColumn(["upc"]),
    quantity: parseInt(findColumn(["quantity", "streams", "plays", "units"])) || 0,
    earningsCents: Math.round(earnings * 100), // Convert to cents
  };
}

/**
 * Map Spotify for Artists columns to our schema
 */
export interface SpotifyArtistsRow {
  date?: Date;
  contentTitle?: string;
  streams?: number;
  listeners?: number;
  saves?: number;
}

export function mapSpotifyArtistsRow(row: ParsedRow): SpotifyArtistsRow {
  const findColumn = (names: string[]): string => {
    for (const name of names) {
      const key = Object.keys(row).find(k => k.toLowerCase().includes(name.toLowerCase()));
      if (key) return row[key];
    }
    return "";
  };
  
  return {
    date: parseDate(findColumn(["date", "day"])),
    contentTitle: findColumn(["song", "track", "title", "name"]),
    streams: parseInt(findColumn(["streams", "plays"])) || 0,
    listeners: parseInt(findColumn(["listeners", "unique listeners"])) || 0,
    saves: parseInt(findColumn(["saves", "saved"])) || 0,
  };
}

/**
 * Map YouTube Studio columns to our schema
 */
export interface YouTubeRow {
  date?: Date;
  contentTitle?: string;
  contentId?: string;
  views?: number;
  watchTimeMinutes?: number;
  subscribers?: number;
  likes?: number;
  comments?: number;
  shares?: number;
  impressions?: number;
  ctr?: number;
  estimatedRevenueCents?: number;
}

export function mapYouTubeRow(row: ParsedRow): YouTubeRow {
  const findColumn = (names: string[]): string => {
    for (const name of names) {
      const key = Object.keys(row).find(k => k.toLowerCase().includes(name.toLowerCase()));
      if (key) return row[key];
    }
    return "";
  };
  
  const revenue = parseFloat(findColumn(["revenue", "estimated revenue", "earnings"])) || 0;
  const ctrStr = findColumn(["ctr", "click-through rate", "click through"]);
  const ctr = parseFloat(ctrStr.replace("%", "")) || 0;
  
  return {
    date: parseDate(findColumn(["date", "day"])),
    contentTitle: findColumn(["video title", "title", "content"]),
    contentId: findColumn(["video id", "content id", "id"]),
    views: parseInt(findColumn(["views", "view count"])) || 0,
    watchTimeMinutes: Math.round(parseFloat(findColumn(["watch time", "watch hours"])) * 60) || 0,
    subscribers: parseInt(findColumn(["subscribers", "subs gained", "subscribers gained"])) || 0,
    likes: parseInt(findColumn(["likes"])) || 0,
    comments: parseInt(findColumn(["comments"])) || 0,
    shares: parseInt(findColumn(["shares"])) || 0,
    impressions: parseInt(findColumn(["impressions"])) || 0,
    ctr: Math.round(ctr * 100), // Store as integer (5.5% = 550)
    estimatedRevenueCents: Math.round(revenue * 100),
  };
}

/**
 * Parse date from various formats
 */
function parseDate(dateStr: string): Date | undefined {
  if (!dateStr) return undefined;
  
  // Try ISO format first
  let date = new Date(dateStr);
  if (!isNaN(date.getTime())) return date;
  
  // Try MM/DD/YYYY
  const mdyMatch = dateStr.match(/(\d{1,2})\/(\d{1,2})\/(\d{4})/);
  if (mdyMatch) {
    return new Date(parseInt(mdyMatch[3]), parseInt(mdyMatch[1]) - 1, parseInt(mdyMatch[2]));
  }
  
  // Try DD/MM/YYYY
  const dmyMatch = dateStr.match(/(\d{1,2})\/(\d{1,2})\/(\d{4})/);
  if (dmyMatch) {
    return new Date(parseInt(dmyMatch[3]), parseInt(dmyMatch[2]) - 1, parseInt(dmyMatch[1]));
  }
  
  return undefined;
}

/**
 * Detect source type from file content/headers
 */
export function detectSourceType(headers: string[]): "distrokid" | "spotify_artists" | "youtube" | "unknown" {
  const headerStr = headers.join(" ").toLowerCase();
  
  if (headerStr.includes("isrc") && (headerStr.includes("store") || headerStr.includes("earnings"))) {
    return "distrokid";
  }
  
  if (headerStr.includes("video") || headerStr.includes("watch time") || headerStr.includes("impressions")) {
    return "youtube";
  }
  
  if (headerStr.includes("streams") && (headerStr.includes("listeners") || headerStr.includes("saves"))) {
    return "spotify_artists";
  }
  
  return "unknown";
}
