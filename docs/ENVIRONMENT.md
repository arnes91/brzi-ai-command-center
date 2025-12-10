# Environment Variables

This document describes all environment variables used by the Brzi AI Command Center.

## Required Variables

### Database

| Variable | Description | Example |
|----------|-------------|---------|
| `DATABASE_URL` | MySQL/TiDB connection string | `mysql://user:pass@host:3306/db` |

### Authentication

| Variable | Description | Example |
|----------|-------------|---------|
| `JWT_SECRET` | Secret key for signing session tokens | Random 32+ character string |
| `OWNER_EMAIL` | Email for owner access control | `arnes.osmic@gmail.com` |

### Spotify API

| Variable | Description | How to Obtain |
|----------|-------------|---------------|
| `SPOTIFY_CLIENT_ID` | Spotify API client ID | [Spotify Developer Dashboard](https://developer.spotify.com/dashboard) |
| `SPOTIFY_CLIENT_SECRET` | Spotify API client secret | Same dashboard, create an app |

### YouTube API

| Variable | Description | How to Obtain |
|----------|-------------|---------------|
| `YOUTUBE_API_KEY` | YouTube Data API v3 key | [Google Cloud Console](https://console.cloud.google.com/apis/credentials) |

## Manus Platform Variables

These are automatically configured when deployed on Manus:

| Variable | Description |
|----------|-------------|
| `VITE_APP_ID` | Manus OAuth application ID |
| `OAUTH_SERVER_URL` | Manus OAuth backend URL |
| `VITE_OAUTH_PORTAL_URL` | Manus login portal URL |
| `OWNER_OPEN_ID` | Owner's Manus OAuth ID |
| `OWNER_NAME` | Owner's display name |
| `BUILT_IN_FORGE_API_URL` | Manus built-in API endpoint |
| `BUILT_IN_FORGE_API_KEY` | Manus API authentication key |
| `VITE_FRONTEND_FORGE_API_KEY` | Frontend API key |
| `VITE_FRONTEND_FORGE_API_URL` | Frontend API URL |
| `VITE_ANALYTICS_ENDPOINT` | Analytics tracking endpoint |
| `VITE_ANALYTICS_WEBSITE_ID` | Analytics website ID |

## Configuration for External Deployment

When deploying outside Manus platform, create a `.env` file with:

```bash
# Database
DATABASE_URL=mysql://username:password@hostname:3306/database_name

# Authentication
JWT_SECRET=generate-a-random-32-character-string-here

# Spotify (get from developer.spotify.com)
SPOTIFY_CLIENT_ID=your_client_id
SPOTIFY_CLIENT_SECRET=your_client_secret

# YouTube (get from console.cloud.google.com)
YOUTUBE_API_KEY=your_api_key
```

## Security Notes

1. **Never commit `.env` files** to version control
2. **Rotate secrets regularly**, especially after team member changes
3. **Use different credentials** for development and production
4. **Restrict API key permissions** to only required scopes

## Obtaining API Credentials

### Spotify API

1. Go to [Spotify Developer Dashboard](https://developer.spotify.com/dashboard)
2. Log in with your Spotify account
3. Click "Create App"
4. Fill in app details (name, description)
5. Copy Client ID and Client Secret

### YouTube API

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select existing
3. Enable "YouTube Data API v3"
4. Go to Credentials → Create Credentials → API Key
5. Restrict the key to YouTube Data API v3
