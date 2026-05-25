# CineMatch Movie Recommendation System

A browser-based movie recommendation project with a clean interface, live movie search, upcoming movie dates, and an offline fallback catalogue.

## Features

- Live movie search by title using the movie service API
- Upcoming movie release dates and details
- Pick a favorite movie to influence recommendations
- Filter by genre, mood, and minimum rating
- Sort recommendations by match score, rating, or release year
- Offline demo mode when no API key is saved
- Responsive interface for desktop and mobile

## How to Run

Open `index.html` in any modern browser.

No server, database, or package installation is required.

## Live Data Setup

Create a `config.js` file from `config.example.js` and paste your API key there.

```js
window.CINEMATCH_CONFIG = {
  API_KEY: "your-key-here"
};
```

`config.js` is ignored by git so your API key is not uploaded to GitHub.

## Project Files

- `index.html` - app structure
- `style.css` - responsive UI styling
- `app.js` - API calls, fallback movie data, filters, scoring, and rendering

## Recommendation Logic

Offline sample movies receive a score using:

- genre overlap with the selected favorite movie
- selected genre filters
- mood match
- rating
- release year freshness

Live search results come from the movie service and are ranked with rating, release year, popularity, and the current filters.

## Attribution

This product uses a movie service API but is not endorsed or certified by any external provider.
