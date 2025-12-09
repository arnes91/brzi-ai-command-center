# Analytics File Formats Research

## DistroKid Earnings Export

**Format:** TSV (Tab-Separated Values) or CSV
**Source:** Bank > See Excruciating Detail > Download

**Known Columns (from community sources):**
- Reporting Date
- Sale Month
- Store (Spotify, Apple Music, Amazon, etc.)
- Artist
- Title (Song name)
- ISRC
- UPC
- Quantity (streams/downloads)
- Earnings (USD)
- Country
- Release Date

**Notes:**
- Files may have DOS line endings (\r) instead of Unix (\n)
- Currency is typically USD
- Can filter by date range, store, artist before download

---

## Spotify for Artists Export

**Format:** CSV (Comma-Separated Values)
**Source:** Spotify for Artists Dashboard > Click download icon

**Available Exports:**
1. **Song Stream Counts** - streams per song
2. **Audience Timeline** - listeners/followers over time
3. **Songs Table** - detailed song performance
4. **Playlists Table** - playlist placements

**Typical Columns for Songs:**
- Song Name
- Artist
- Streams
- Listeners
- Saves
- Playlist Adds
- Date

**Typical Columns for Audience:**
- Date
- Listeners
- Followers
- Streams

---

## YouTube Studio Analytics Export

**Format:** CSV or Google Sheets
**Source:** YouTube Studio > Analytics > Advanced Mode > Export

**Available Reports:**
- Views
- Watch time
- Subscribers
- Revenue (if monetized)
- Traffic sources
- Demographics
- Top videos

**Typical Columns:**
- Date
- Video Title
- Views
- Watch time (hours)
- Average view duration
- Subscribers gained
- Subscribers lost
- Estimated revenue
- Impressions
- Click-through rate
- Likes
- Comments
- Shares

---

## Implementation Strategy

1. **Unified Import Schema:**
   - Create flexible schema that can handle all three sources
   - Use source_type field to distinguish origin
   - Normalize column names during import

2. **Parser Requirements:**
   - Handle TSV (tab) and CSV (comma) delimiters
   - Handle DOS/Unix line endings
   - Auto-detect column headers
   - Validate data types (dates, numbers)

3. **Data Normalization:**
   - Convert all dates to UTC timestamps
   - Standardize currency to USD
   - Map store names to consistent values
