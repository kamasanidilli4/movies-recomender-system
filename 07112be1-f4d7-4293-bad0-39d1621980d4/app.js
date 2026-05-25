const TMDB_BASE_URL = "https://api.themoviedb.org/3";
const TMDB_IMAGE_URL = "https://image.tmdb.org/t/p/w500";
const PLACEHOLDER_POSTER = "https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?auto=format&fit=crop&w=500&q=80";
const API_KEY_STORAGE = "cinematch_tmdb_api_key";
const THEME_STORAGE = "cinematch_theme";
const TMDB_TIMEOUT_MS = 9000;
const SEARCH_QUERY_MIN_LENGTH = 2;
const DEFAULT_TMDB_API_KEY = getConfiguredApiKey();
const FALLBACK_GENRES = [
  { id: 28, name: "Action" },
  { id: 12, name: "Adventure" },
  { id: 16, name: "Animation" },
  { id: 35, name: "Comedy" },
  { id: 80, name: "Crime" },
  { id: 18, name: "Drama" },
  { id: 27, name: "Horror" },
  { id: 10402, name: "Music" },
  { id: 9648, name: "Mystery" },
  { id: 10749, name: "Romance" },
  { id: 878, name: "Science Fiction" },
  { id: 53, name: "Thriller" }
];

const MOOD_GENRE_MAP = {
  uplifting: new Set(["35", "10749", "10402", "12"]),
  thoughtful: new Set(["18", "878", "9648", "10749", "10751"]),
  intense: new Set(["28", "80", "53", "27"])
};

const SEARCH_HISTORY_KEY = "cinematch_search_history";
const DEFAULT_SEARCH_HISTORY = 5;

let searchController = null;
let discoverController = null;

function getConfiguredApiKey() {
  const config = window.CINEMATCH_CONFIG || window.__ENV || {};
  const key = (config.API_KEY || config.TMDB_API_KEY || config.VITE_API_KEY || config.VITE_TMDB_API_KEY || "").trim();
  return key && key !== "paste-your-api-key-here" ? key : "";
}

function getStoredApiKey() {
  const key = localStorage.getItem(API_KEY_STORAGE)?.trim() || "";
  return key && key !== "paste-your-api-key-here" ? key : "";
}

function getLocalPopularMovies() {
  return sampleMovies
    .slice()
    .sort((a, b) => b.rating - a.rating || b.year - a.year);
}

const sampleMovies = [
  {
    title: "Inception",
    year: 2010,
    releaseDate: "2010-07-16",
    rating: 8.8,
    genres: ["Sci-Fi", "Action", "Thriller"],
    genreIds: ["878", "28", "53"],
    mood: "intense",
    language: "EN",
    languageCode: "en",
    poster: "https://images.unsplash.com/photo-1518709268805-4e9042af2176?auto=format&fit=crop&w=500&q=80",
    description: "A skilled thief enters dreams to plant an idea inside a guarded mind."
  },
  {
    title: "Interstellar",
    year: 2014,
    releaseDate: "2014-11-07",
    rating: 8.7,
    genres: ["Sci-Fi", "Adventure", "Drama"],
    genreIds: ["878", "12", "18"],
    mood: "thoughtful",
    language: "EN",
    languageCode: "en",
    poster: "https://images.unsplash.com/photo-1446776811953-b23d57bd21aa?auto=format&fit=crop&w=500&q=80",
    description: "Explorers travel through space to find humanity a new home."
  },
  {
    title: "The Dark Knight",
    year: 2008,
    releaseDate: "2008-07-18",
    rating: 9.0,
    genres: ["Action", "Crime", "Drama"],
    genreIds: ["28", "80", "18"],
    mood: "intense",
    language: "EN",
    languageCode: "en",
    poster: "https://images.unsplash.com/photo-1509347528160-9a9e33742cdb?auto=format&fit=crop&w=500&q=80",
    description: "A masked hero faces a chaotic criminal mastermind in Gotham."
  },
  {
    title: "Parasite",
    year: 2019,
    releaseDate: "2019-05-30",
    rating: 8.5,
    genres: ["Drama", "Thriller", "Comedy"],
    genreIds: ["18", "53", "35"],
    mood: "thoughtful",
    language: "KO",
    languageCode: "ko",
    poster: "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=500&q=80",
    description: "Two families become entangled in a sharp story about class and survival."
  },
  {
    title: "La La Land",
    year: 2016,
    releaseDate: "2016-12-09",
    rating: 8.0,
    genres: ["Romance", "Drama", "Music"],
    genreIds: ["10749", "18", "10402"],
    mood: "uplifting",
    language: "EN",
    languageCode: "en",
    poster: "https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&w=500&q=80",
    description: "An actor and a jazz musician chase art, love, and ambition in Los Angeles."
  },
  {
    title: "Coco",
    year: 2017,
    releaseDate: "2017-11-22",
    rating: 8.4,
    genres: ["Animation", "Adventure", "Music"],
    genreIds: ["16", "12", "10402"],
    mood: "uplifting",
    language: "EN",
    languageCode: "en",
    poster: "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=500&q=80",
    description: "A young musician enters a magical world to uncover his family history."
  },
  {
    title: "Arrival",
    year: 2016,
    releaseDate: "2016-11-11",
    rating: 7.9,
    genres: ["Sci-Fi", "Drama", "Mystery"],
    genreIds: ["878", "18", "9648"],
    mood: "thoughtful",
    language: "EN",
    languageCode: "en",
    poster: "https://images.unsplash.com/photo-1462331940025-496dfbfc7564?auto=format&fit=crop&w=500&q=80",
    description: "A linguist works to understand visitors whose language changes everything."
  },
  {
    title: "Whiplash",
    year: 2014,
    releaseDate: "2014-10-10",
    rating: 8.5,
    genres: ["Drama", "Music"],
    genreIds: ["18", "10402"],
    mood: "intense",
    language: "EN",
    languageCode: "en",
    poster: "https://images.unsplash.com/photo-1516280440614-37939bbacd81?auto=format&fit=crop&w=500&q=80",
    description: "A young drummer pushes himself under a ruthless instructor."
  },
  {
    title: "Hi Nanna",
    year: 2023,
    releaseDate: "2023-12-07",
    rating: 8.2,
    genres: ["Drama", "Romance"],
    genreIds: ["18", "10749"],
    mood: "thoughtful",
    language: "TE",
    languageCode: "te",
    poster: "https://images.unsplash.com/photo-1518895949257-7621c3c786d7?auto=format&fit=crop&w=500&q=80",
    description: "A tender Telugu drama about a father, his daughter, and a woman whose arrival changes their lives."
  },
  {
    title: "Sita Ramam",
    year: 2022,
    releaseDate: "2022-08-05",
    rating: 8.5,
    genres: ["Romance", "Drama", "Mystery"],
    genreIds: ["10749", "18", "9648"],
    mood: "thoughtful",
    language: "TE",
    languageCode: "te",
    poster: "https://images.unsplash.com/photo-1516483638261-f4dbaf036963?auto=format&fit=crop&w=500&q=80",
    description: "A sweeping romantic drama built around a lost letter and a love story that crosses borders."
  },
  {
    title: "Jersey",
    year: 2019,
    releaseDate: "2019-04-19",
    rating: 8.5,
    genres: ["Drama"],
    genreIds: ["18"],
    mood: "uplifting",
    language: "TE",
    languageCode: "te",
    poster: "https://images.unsplash.com/photo-1546519638-68e109498ffc?auto=format&fit=crop&w=500&q=80",
    description: "A former cricketer returns to the game for one last chance to prove himself to his son."
  },
  {
    title: "96",
    year: 2018,
    releaseDate: "2018-10-04",
    rating: 8.5,
    genres: ["Romance", "Drama"],
    genreIds: ["10749", "18"],
    mood: "thoughtful",
    language: "TA",
    languageCode: "ta",
    poster: "https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=500&q=80",
    description: "Two school friends meet years later and revisit a quiet, unfinished love."
  },
  {
    title: "Drishyam",
    year: 2013,
    releaseDate: "2013-12-19",
    rating: 8.3,
    genres: ["Drama", "Thriller", "Crime"],
    genreIds: ["18", "53", "80"],
    mood: "intense",
    language: "ML",
    languageCode: "ml",
    poster: "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=500&q=80",
    description: "A family man uses stories and timing to protect his loved ones after a dangerous incident."
  },
  {
    title: "KGF",
    year: 2018,
    releaseDate: "2018-12-21",
    rating: 8.2,
    genres: ["Action", "Crime", "Drama"],
    genreIds: ["28", "80", "18"],
    mood: "intense",
    language: "KN",
    languageCode: "kn",
    poster: "https://images.unsplash.com/photo-1485846234645-a62644f84728?auto=format&fit=crop&w=500&q=80",
    description: "A daring journey through power, ambition, and survival in the world of gold." 
  }
];

const state = {
  apiKey: DEFAULT_TMDB_API_KEY || getStoredApiKey(),
  query: "",
  favorite: sampleMovies[0].title,
  genres: new Set(),
  language: "any",
  year: "any",
  rating: "any",
  runtime: "any",
  provider: "any",
  mood: "any",
  sort: "popularity.desc",
  page: 1,
  totalPages: 1,
  liveMovies: getLocalPopularMovies(),
  searchRecommendations: [],
  recommendationSeed: "",
  upcomingMovies: getLocalPopularMovies().slice(0, 6),
  movieSource: "local",
  upcomingSource: "local",
  genreMap: new Map(),
  providerMap: new Map(),
  loading: false,
  recommendationsLoading: false,
  discoverLoading: false,
  error: "",
  searchHistory: [],
  suggestions: [],
  focusSuggestionIndex: -1,
  isSearchMode: false
};

const apiStatus = document.querySelector("#apiStatus");
const searchInput = document.querySelector("#searchInput");
const searchButton = document.querySelector("#searchButton");
const searchSuggestions = document.querySelector("#searchSuggestions");
const favoriteSelect = document.querySelector("#favoriteSelect");
const genreFilters = document.querySelector("#genreFilters");
const languageSelect = document.querySelector("#languageSelect");
const yearSelect = document.querySelector("#yearSelect");
const ratingSelect = document.querySelector("#ratingSelect");
const runtimeSelect = document.querySelector("#runtimeSelect");
const providerSelect = document.querySelector("#providerSelect");
const applyFiltersButton = document.querySelector("#applyFiltersButton");
const resetButton = document.querySelector("#resetButton");
const sortSelect = document.querySelector("#sortSelect");
const refreshUpcomingButton = document.querySelector("#refreshUpcomingButton");
const filterPanel = document.querySelector("#filterPanel");
const menuButton = document.querySelector("#menuButton");
const profileButton = document.querySelector("#profileButton");
const themeToggleButton = document.querySelector("#themeToggleButton");
const themeToggleText = document.querySelector("#themeToggleText");
const closeFiltersButton = document.querySelector("#closeFiltersButton");
const drawerOverlay = document.querySelector("#drawerOverlay");
const movieGrid = document.querySelector("#movieGrid");
const searchRecommendationSection = document.querySelector("#searchRecommendationSection");
const searchRecommendationGrid = document.querySelector("#searchRecommendationGrid");
const searchRecommendationTitle = document.querySelector("#searchRecommendationTitle");
const searchRecommendationState = document.querySelector("#searchRecommendationState");
const upcomingGrid = document.querySelector("#upcomingGrid");
const emptyState = document.querySelector("#emptyState");
const upcomingState = document.querySelector("#upcomingState");
const trendingTodayGrid = document.querySelector("#trendingTodayGrid");
const trendingTodayState = document.querySelector("#trendingTodayState");
const trendingWeekGrid = document.querySelector("#trendingWeekGrid");
const trendingWeekState = document.querySelector("#trendingWeekState");
const topRatedGrid = document.querySelector("#topRatedGrid");
const topRatedState = document.querySelector("#topRatedState");
const nowPlayingGrid = document.querySelector("#nowPlayingGrid");
const nowPlayingState = document.querySelector("#nowPlayingState");
const matchCount = document.querySelector("#matchCount");
const topScore = document.querySelector("#topScore");
const resultEyebrow = document.querySelector("#resultEyebrow");
const resultTitle = document.querySelector("#resultTitle");
const heroTitle = document.querySelector("#heroTitle");
const heroCopy = document.querySelector("#heroCopy");
const template = document.querySelector("#movieCardTemplate");
const movieDialog = document.querySelector("#movieDialog");
const closeDialogButton = document.querySelector("#closeDialogButton");
const dialogPoster = document.querySelector("#dialogPoster");
const dialogTitle = document.querySelector("#dialogTitle");
const dialogMeta = document.querySelector("#dialogMeta");
const dialogDescription = document.querySelector("#dialogDescription");
const dialogTags = document.querySelector("#dialogTags");

function debounce(fn, delay = 450) {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), delay);
  };
}

function getAllGenres() {
  return FALLBACK_GENRES;
}

function renderGenreFilters(genres = FALLBACK_GENRES) {
  genreFilters.replaceChildren();
  genres
    .slice()
    .sort((a, b) => a.name.localeCompare(b.name))
    .forEach((genre) => {
      const id = String(genre.id);
      const label = document.createElement("label");
      label.innerHTML = `<input type="checkbox" value="${id}"><span>${genre.name}</span>`;
      label.querySelector("input").checked = state.genres.has(id);
      genreFilters.appendChild(label);
    });
}

function populateYearOptions() {
  const currentYear = new Date().getFullYear();
  for (let year = currentYear; year >= 1980; year -= 1) {
    const option = document.createElement("option");
    option.value = String(year);
    option.textContent = String(year);
    yearSelect.appendChild(option);
  }
}

async function loadProviders() {
  if (!state.apiKey || !providerSelect) return;
  providerSelect.replaceChildren();
  const emptyOption = document.createElement("option");
  emptyOption.value = "any";
  emptyOption.textContent = "Any provider";
  providerSelect.appendChild(emptyOption);

  try {
    const data = await tmdbFetch("/watch/providers/movie", { language: "en-US", watch_region: "US" });
    const providers = Array.isArray(data.results) ? data.results : [];
    providers
      .sort((a, b) => a.provider_name.localeCompare(b.provider_name))
      .forEach((provider) => {
        const option = document.createElement("option");
        option.value = String(provider.provider_id);
        option.textContent = provider.provider_name;
        providerSelect.appendChild(option);
      });
    state.providerMap = new Map((providers || []).map((item) => [String(item.provider_id), item.provider_name]));
  } catch (error) {
    console.error("Could not load provider list", error);
  }
}

function setupControls() {
  if (favoriteSelect) {
    sampleMovies.forEach((movie) => {
      const option = document.createElement("option");
      option.value = movie.title;
      option.textContent = movie.title;
      favoriteSelect.appendChild(option);
    });
  }

  state.searchHistory = getSearchHistory();
  renderGenreFilters(getAllGenres());
  populateYearOptions();
  loadProviders();
  sortSelect.value = state.sort;
  yearSelect.value = state.year;
  ratingSelect.value = state.rating;
  runtimeSelect.value = state.runtime;
  providerSelect.value = state.provider;

  searchInput.addEventListener("input", debounce((event) => {
    state.query = event.target.value.trim();
    console.log("fetching suggestions for", state.query);
    fetchSearchSuggestions();
  }, 240));

  searchInput.addEventListener("keydown", (event) => {
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      moveSuggestionFocus(event.key === "ArrowDown" ? 1 : -1);
    }

    if (event.key === "Escape") {
      hideSearchSuggestions();
      return;
    }

    if (event.key === "Enter") {
      event.preventDefault();
      if (state.focusSuggestionIndex >= 0) {
        selectFocusedSuggestion();
        return;
      }
      state.query = searchInput.value.trim();
      hideSearchSuggestions();
      console.log("search triggered by Enter", state.query);
      runMovieSearch();
    }
  });

  searchButton?.addEventListener("click", () => {
    state.query = searchInput.value.trim();
    hideSearchSuggestions();
    console.log("search triggered by button", state.query);
    runMovieSearch();
  });

  searchInput.addEventListener("focus", () => {
    if (state.query.length >= 2) fetchSearchSuggestions();
  });

  genreFilters.addEventListener("change", (event) => {
    if (!event.target.matches("input[type='checkbox']")) return;
    event.target.checked ? state.genres.add(event.target.value) : state.genres.delete(event.target.value);
    renderGenreFilters(state.genreMap.size ? [...state.genreMap.entries()].map(([id, name]) => ({ id, name })) : getAllGenres());
    updateFilters();
  });

  languageSelect.addEventListener("change", (event) => {
    state.language = event.target.value;
    updateFilters();
  });

  yearSelect.addEventListener("change", (event) => {
    state.year = event.target.value;
    updateFilters();
  });

  ratingSelect.addEventListener("change", (event) => {
    state.rating = event.target.value;
    updateFilters();
  });

  runtimeSelect.addEventListener("change", (event) => {
    state.runtime = event.target.value;
    updateFilters();
  });

  providerSelect.addEventListener("change", (event) => {
    state.provider = event.target.value;
    updateFilters();
  });

  document.querySelectorAll("input[name='mood']").forEach((input) => {
    input.addEventListener("change", (event) => {
      state.mood = event.target.value;
      updateFilters();
    });
  });

  sortSelect.addEventListener("change", (event) => {
    state.sort = event.target.value;
    updateFilters();
  });

  applyFiltersButton?.addEventListener("click", () => {
    updateFilters();
    closeFilterPanel();
  });
  refreshUpcomingButton.addEventListener("click", loadUpcomingMovies);
  resetButton.addEventListener("click", () => {
    resetFilters();
    closeFilterPanel();
  });
  menuButton.addEventListener("click", toggleFilterPanel);
  profileButton.addEventListener("click", openFilterPanel);
  themeToggleButton.addEventListener("click", toggleTheme);
  closeFiltersButton.addEventListener("click", closeFilterPanel);
  drawerOverlay.addEventListener("click", closeFilterPanel);

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      hideSearchSuggestions();
      closeFilterPanel();
      if (movieDialog.open) movieDialog.close();
    }
  });
  document.addEventListener("click", (event) => {
    if (!event.target.closest(".top-search") && !event.target.closest("#searchSuggestions")) hideSearchSuggestions();
  });
  closeDialogButton.addEventListener("click", () => movieDialog.close());
  movieDialog.addEventListener("click", (event) => {
    if (event.target === movieDialog) movieDialog.close();
  });

  window.addEventListener("scroll", handleScroll);
}

function getMoodGenreIds() {
  return state.mood === "any" ? new Set() : (MOOD_GENRE_MAP[state.mood] || new Set());
}

function getDiscoveryGenreIds() {
  const combined = new Set([...state.genres]);
  getMoodGenreIds().forEach((id) => combined.add(id));
  return [...combined];
}

function updateFilters({ skipUpcoming = false } = {}) {
  console.log("Filters changed", {
    query: state.query,
    genres: [...state.genres],
    language: state.language,
    year: state.year,
    rating: state.rating,
    runtime: state.runtime,
    provider: state.provider,
    mood: state.mood,
    sort: state.sort
  });

  if (state.query.length >= SEARCH_QUERY_MIN_LENGTH) {
    if (state.apiKey) {
      searchLiveMovies();
    } else {
      applyLocalSearchFallback();
    }
  } else if (state.apiKey) {
    loadDiscoverMovies(true);
  } else {
    render();
  }

  if (state.apiKey && !skipUpcoming) {
    loadUpcomingMovies();
  }
}

function buildDiscoverParams() {
  const params = {
    page: String(state.page),
    sort_by: state.sort,
    include_adult: "false"
  };

  if (state.language !== "any") params.with_original_language = state.language;
  const genreIds = getDiscoveryGenreIds();
  if (genreIds.length) params.with_genres = genreIds.join(",");
  if (state.year !== "any") params.primary_release_year = state.year;
  if (state.rating !== "any") params["vote_average.gte"] = state.rating;
  if (state.provider !== "any") params.with_watch_providers = state.provider;
  if (state.runtime !== "any") {
    if (state.runtime === "0") {
      params["with_runtime.lte"] = "90";
    } else {
      params["with_runtime.gte"] = state.runtime;
    }
  }

  return params;
}

function loadDiscoverMovies(reset = false) {
  if (!state.apiKey) {
    resetLocalMovieLists();
    return;
  }

  if (reset) {
    state.page = 1;
    state.liveMovies = [];
    state.totalPages = 1;
    movieGrid.innerHTML = "";
  }

  discoverController?.abort();
  discoverController = new AbortController();
  state.discoverLoading = true;
  render();

  const params = buildDiscoverParams();

  tmdbFetch("/discover/movie", params, { signal: discoverController.signal })
    .then((data) => {
      const results = (data.results || []).map(normalizeTmdbMovie);
      if (reset) {
        state.liveMovies = results;
      } else {
        state.liveMovies = state.liveMovies.concat(results);
      }
      state.totalPages = data.total_pages || 1;
      state.movieSource = "tmdb";
      setApiStatus(
        `Showing ${state.liveMovies.length} discover results with current filters.`,
        "connected"
      );
      render();
    })
    .catch((error) => {
      if (error.name === "AbortError") return;
      console.error("Discover load failed", error);
      setApiStatus(error.message || "Could not load discover movies.", "error");
      state.movieSource = "local";
      state.liveMovies = getLocalPopularMovies();
      render();
    })
    .finally(() => {
      state.discoverLoading = false;
      render();
    });
}

function handleScroll() {
  if (state.discoverLoading || state.page >= state.totalPages) return;
  const nearBottom = window.innerHeight + window.pageYOffset >= document.body.offsetHeight - 720;
  if (nearBottom) {
    state.page += 1;
    loadDiscoverMovies(false);
  }
}

function getSearchHistory() {
  try {
    const raw = localStorage.getItem(SEARCH_HISTORY_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveSearchHistory(query) {
  if (!query) return;
  const normalized = query.trim().toLowerCase();
  if (!normalized) return;
  state.searchHistory = [normalized, ...state.searchHistory.filter((item) => item !== normalized)].slice(0, DEFAULT_SEARCH_HISTORY);
  localStorage.setItem(SEARCH_HISTORY_KEY, JSON.stringify(state.searchHistory));
}

function fetchSearchSuggestions() {
  const query = state.query;
  state.focusSuggestionIndex = -1;
  if (!query || query.length < 2) {
    state.suggestions = [];
    renderSearchSuggestions();
    return;
  }

  if (!state.apiKey) {
    state.suggestions = [];
    renderSearchSuggestions();
    return;
  }

  searchController?.abort();
  const controller = new AbortController();
  searchController = controller;
  renderSearchSuggestions(true, true);

  tmdbFetch("/search/movie", {
    query,
    include_adult: "false",
    page: "1"
  }, { signal: controller.signal })
    .then((data) => {
      if (searchController !== controller) return;
      state.suggestions = (data.results || []).slice(0, 8).map(normalizeTmdbMovie);
      renderSearchSuggestions();
    })
    .catch((error) => {
      if (error.name === "AbortError") return;
      console.error("Suggestion search failed", error);
      state.suggestions = [];
      renderSearchSuggestions();
    });
}

function moveSuggestionFocus(direction) {
  const suggestions = Array.from(searchSuggestions.querySelectorAll("button.suggestion-item"));
  if (!suggestions.length) return;
  state.focusSuggestionIndex = (state.focusSuggestionIndex + direction + suggestions.length) % suggestions.length;
  suggestions.forEach((button, index) => {
    button.classList.toggle("focused", index === state.focusSuggestionIndex);
    if (index === state.focusSuggestionIndex) button.scrollIntoView({ block: "nearest" });
  });
}

function selectFocusedSuggestion() {
  const suggestions = Array.from(searchSuggestions.querySelectorAll("button.suggestion-item"));
  const button = suggestions[state.focusSuggestionIndex];
  if (!button) return;
  button.click();
}

function selectSearchSuggestion(movie) {
  state.query = movie.title;
  searchInput.value = movie.title;
  saveSearchHistory(movie.title);
  hideSearchSuggestions();
  runMovieSearch();
}

function applyLocalSearchFallback(message = "") {
  state.movieSource = "local";
  state.loading = false;
  state.recommendationsLoading = false;
  state.error = message;
  state.liveMovies = localSearchMovies(state.query);
  const seedMovie = state.liveMovies[0] || findBestLocalSeed(state.query);
  state.searchRecommendations = getLocalRelatedMovies(seedMovie);
  state.recommendationSeed = seedMovie?.title || state.query;
  if (message) setApiStatus(message, "error");
  render();
  renderSearchSuggestions();
  renderSearchRecommendations();
}

function runMovieSearch() {
  if (state.query.length < SEARCH_QUERY_MIN_LENGTH) {
    hideSearchSuggestions();
    resetLocalMovieLists();
    if (state.apiKey) loadPopularMovies();
    return;
  }

  state.apiKey ? searchLiveMovies() : applyLocalSearchFallback();
}

function applyTheme(theme) {
  const isDark = theme === "dark";
  document.body.classList.toggle("dark-theme", isDark);
  themeToggleButton.setAttribute("aria-pressed", String(isDark));
  themeToggleButton.setAttribute("aria-label", isDark ? "Switch to light mode" : "Switch to dark mode");
  themeToggleText.textContent = isDark ? "Dark" : "Light";
}

function toggleTheme() {
  const nextTheme = document.body.classList.contains("dark-theme") ? "light" : "dark";
  localStorage.setItem(THEME_STORAGE, nextTheme);
  applyTheme(nextTheme);
}

function toggleFilterPanel() {
  console.log("Menu clicked");
  const isOpen = filterPanel.classList.contains("is-open");
  if (isOpen) {
    closeFilterPanel();
  } else {
    openFilterPanel();
  }
}

function openFilterPanel() {
  console.log("Sidebar opened");
  filterPanel.classList.add("is-open", "active");
  filterPanel.setAttribute("aria-hidden", "false");
  menuButton.setAttribute("aria-expanded", "true");
  menuButton.classList.add("is-active");
  drawerOverlay.hidden = false;
  document.body.classList.add("drawer-open");
}

function closeFilterPanel() {
  console.log("Sidebar closed");
  filterPanel.classList.remove("is-open", "active");
  filterPanel.setAttribute("aria-hidden", "true");
  menuButton.setAttribute("aria-expanded", "false");
  menuButton.classList.remove("is-active");
  drawerOverlay.hidden = true;
  document.body.classList.remove("drawer-open");
}

function setApiStatus(message, type = "") {
  apiStatus.textContent = message;
  apiStatus.className = `api-status ${type}`.trim();
}

async function tmdbFetch(path, params = {}, options = {}) {
  if (!state.apiKey) {
    throw new Error("Missing API key. Add API_KEY in config.js.");
  }

  const url = new URL(`${TMDB_BASE_URL}${path}`);
  url.searchParams.set("api_key", state.apiKey);
  url.searchParams.set("language", "en-US");
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== "") url.searchParams.set(key, value);
  });

  const timeoutController = new AbortController();
  const timeoutId = setTimeout(() => timeoutController.abort(), TMDB_TIMEOUT_MS);
  const fetchOptions = {
    ...options,
    signal: mergeAbortSignals(options.signal, timeoutController.signal)
  };

  try {
    const response = await fetch(url, fetchOptions);
    if (!response.ok) {
      const message = await response.text().catch(() => "");
      console.error("API request failed", {
        path,
        status: response.status,
        statusText: response.statusText,
        message
      });
      throw new Error(response.status === 401 ? "Invalid API key." : `API request failed with status ${response.status}.`);
    }
    return await response.json();
  } catch (error) {
    if (error.name === "AbortError" && !options.signal?.aborted) {
      throw new Error("The request took too long to respond. Showing local movies instead.");
    }
    if (error instanceof TypeError && error.message.toLowerCase().includes("fetch")) {
      console.error("Network/CORS error", { path, error });
      throw new Error("Network error: Could not connect to the movie service.");
    }
    throw error;
  } finally {
    clearTimeout(timeoutId);
  }
}

function mergeAbortSignals(...signals) {
  const activeSignals = signals.filter(Boolean);
  if (activeSignals.length === 1) return activeSignals[0];
  if (AbortSignal.any) return AbortSignal.any(activeSignals);

  const controller = new AbortController();
  activeSignals.forEach((signal) => {
    if (signal.aborted) {
      controller.abort();
      return;
    }
    signal.addEventListener("abort", () => controller.abort(), { once: true });
  });
  return controller.signal;
}

function normalizeTmdbMovie(movie) {
  const releaseDate = movie.release_date || "";
  return {
    id: movie.id,
    title: movie.title || movie.original_title || "Untitled movie",
    year: releaseDate ? Number(releaseDate.slice(0, 4)) : 0,
    releaseDate,
    rating: Number(movie.vote_average || 0),
    genreIds: (movie.genre_ids || []).map(String),
    genres: movie.genre_ids?.length ? movie.genre_ids.map((id) => state.genreMap.get(id) || "Movie") : ["Movie"],
    mood: "any",
    languageCode: movie.original_language?.toLowerCase() || "unknown",
    poster: movie.poster_path ? `${TMDB_IMAGE_URL}${movie.poster_path}` : PLACEHOLDER_POSTER,
    description: movie.overview || "No overview is available yet.",
    popularity: Math.round(movie.popularity || 0),
    language: movie.original_language?.toUpperCase() || "N/A"
  };
}

async function searchLiveMovies() {
  if (!state.apiKey) {
    applyLocalSearchFallback("Missing API key. Showing local movie matches instead.");
    return;
  }
  if (state.query.length < SEARCH_QUERY_MIN_LENGTH) {
    hideSearchSuggestions();
    clearSearchRecommendations();
    loadPopularMovies();
    return;
  }

  searchController?.abort();
  const controller = new AbortController();
  searchController = controller;
  state.loading = true;
  state.recommendationsLoading = true;
  state.searchRecommendations = [];
  state.recommendationSeed = "";
  state.error = "";
  console.log("live search triggered", state.query);
  render();
  if (!searchSuggestions.hidden) renderSearchSuggestions(true);
  renderSearchRecommendations();

  try {
    if (!state.genreMap.size) await loadGenreMap();
    const searchQuery = state.query.trim();
    const searchParams = {
      query: searchQuery,
      include_adult: "false",
      page: "1"
    };
    if (state.language !== "any") searchParams.with_original_language = state.language;
    if (state.year !== "any") searchParams.primary_release_year = state.year;
    if (state.rating !== "any") searchParams["vote_average.gte"] = state.rating;
    if (state.provider !== "any") searchParams.with_watch_providers = state.provider;
    const data = await tmdbFetch("/search/movie", searchParams, { signal: controller.signal });

    if (searchController !== controller) return;

    if (!Array.isArray(data.results)) {
      console.error("Unexpected search response", data);
      throw new Error("The movie service returned an unexpected search response.");
    }

    state.movieSource = "tmdb";
    state.liveMovies = data.results.map(normalizeTmdbMovie);
    state.loading = false;

    if (!state.liveMovies.length) {
      state.recommendationsLoading = false;
      state.searchRecommendations = [];
      state.recommendationSeed = searchQuery;
      setApiStatus(`No movies found for "${searchQuery}".`, "connected");
      render();
      hideSearchSuggestions();
      renderSearchRecommendations();
      return;
    }

    setApiStatus(`Live search loaded ${state.liveMovies.length} result${state.liveMovies.length === 1 ? "" : "s"}.`, "connected");
    render();
    renderSearchSuggestions();

    const seedMovie = state.liveMovies[0];
    if (seedMovie?.id) {
      await loadRecommendationsForMovie(seedMovie, controller);
    } else {
      state.recommendationsLoading = false;
      state.searchRecommendations = [];
      state.recommendationSeed = searchQuery;
      renderSearchRecommendations();
    }
  } catch (error) {
    if (error.name === "AbortError") return;
    console.error("Movie search failed", { query: state.query, error });
    state.error = error.message || "Search failed. Please try again.";
    state.movieSource = "tmdb";
    state.liveMovies = [];
    state.searchRecommendations = [];
    state.recommendationSeed = state.query;
    state.recommendationsLoading = false;
    setApiStatus(state.error, "error");
    hideSearchSuggestions();
  } finally {
    if (searchController === controller) {
      state.loading = false;
      render();
      renderSearchRecommendations();
    }
  }
}

function prepareRelatedMovies(results, seedMovie) {
  return (results || [])
    .map(normalizeTmdbMovie)
    .filter((movie) => movie.id !== seedMovie.id)
    .map((movie) => ({ ...movie, score: scoreMovie(movie) }))
    .sort((a, b) => b.score - a.score || b.rating - a.rating);
}

async function loadRecommendationsForMovie(seedMovie, controller) {
  if (searchController !== controller) return;

  state.recommendationSeed = seedMovie.title;
  renderSearchRecommendations();

  try {
    const recommendationData = await tmdbFetch(`/movie/${seedMovie.id}/recommendations`, { page: "1" }, { signal: controller.signal });
    let relatedMovies = prepareRelatedMovies(recommendationData.results, seedMovie);

    if (!relatedMovies.length) {
      const similarData = await tmdbFetch(`/movie/${seedMovie.id}/similar`, { page: "1" }, { signal: controller.signal });
      relatedMovies = prepareRelatedMovies(similarData.results, seedMovie);
    }

    if (!relatedMovies.length && seedMovie.genreIds.length) {
      const discoverData = await tmdbFetch("/discover/movie", {
        page: "1",
        sort_by: "vote_average.desc",
        "vote_count.gte": "100",
        with_genres: seedMovie.genreIds.slice(0, 2).join(","),
        with_original_language: seedMovie.languageCode === "unknown" ? "" : seedMovie.languageCode
      }, { signal: controller.signal });
      relatedMovies = prepareRelatedMovies(discoverData.results, seedMovie);
    }

    if (searchController !== controller) return;
    state.searchRecommendations = relatedMovies.length ? relatedMovies : getLocalRelatedMovies(seedMovie);
  } catch (error) {
    if (error.name === "AbortError") return;
    console.error("Recommendations fetch failed", { seedMovie, error });
    state.searchRecommendations = getLocalRelatedMovies(seedMovie);
  } finally {
    if (searchController === controller) {
      state.recommendationsLoading = false;
      renderSearchRecommendations();
    }
  }
}

function clearSearchRecommendations() {
  state.searchRecommendations = [];
  state.recommendationSeed = "";
  state.recommendationsLoading = false;
  renderSearchRecommendations();
}

function resetLocalMovieLists() {
  state.movieSource = "local";
  state.liveMovies = getLocalPopularMovies();
  state.error = "";
  clearSearchRecommendations();
  render();
}

function applyLocalSearchFallback(message = "") {
  state.movieSource = "local";
  state.loading = false;
  state.recommendationsLoading = false;
  state.error = message;
  state.liveMovies = localSearchMovies(state.query);

  const seedMovie = state.liveMovies[0] || findBestLocalSeed(state.query);
  state.searchRecommendations = getLocalRelatedMovies(seedMovie);
  state.recommendationSeed = seedMovie?.title || state.query;

  if (message) setApiStatus(message, "error");
  render();
  renderSearchSuggestions();
  renderSearchRecommendations();
}

function renderSearchSuggestions(isLoading = false, forceOpen = false) {
  const hasHistory = state.searchHistory.length > 0;
  const searchQuery = state.query.trim().toLowerCase();
  const historySuggestions = hasHistory
    ? state.searchHistory.filter((item) => item.includes(searchQuery)).slice(0, DEFAULT_SEARCH_HISTORY)
    : [];

  if (searchSuggestions.hidden && !forceOpen) {
    return;
  }

  searchSuggestions.replaceChildren();
  searchSuggestions.hidden = false;

  if (isLoading) {
    const loading = document.createElement("div");
    loading.className = "suggestion-item loading";
    loading.textContent = "Searching live titles...";
    searchSuggestions.appendChild(loading);
    return;
  }

  if (state.suggestions.length) {
    state.suggestions.forEach((movie) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "suggestion-item";
      button.setAttribute("role", "option");
      button.innerHTML = `
        <img class="suggestion-poster" src="${movie.poster}" alt="${movie.title} poster">
        <span class="suggestion-main">
          <span class="suggestion-title">${movie.title}</span>
          <span class="suggestion-meta">${movie.year || "TBA"} · ${movie.language || "N/A"}</span>
        </span>
        <span class="suggestion-score">${movie.rating.toFixed(1)}</span>
      `;
      button.addEventListener("click", (event) => {
        event.stopPropagation();
        selectSearchSuggestion(movie);
      });
      searchSuggestions.appendChild(button);
    });
  }

  if (!state.suggestions.length && historySuggestions.length) {
    historySuggestions.forEach((text) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "suggestion-item";
      button.textContent = text;
      button.addEventListener("click", (event) => {
        event.stopPropagation();
        state.query = text;
        searchInput.value = text;
        hideSearchSuggestions();
        console.log("history suggestion selected", text);
        runMovieSearch();
      });
      searchSuggestions.appendChild(button);
    });
  }

  if (!state.suggestions.length && !historySuggestions.length) {
    const empty = document.createElement("div");
    empty.className = "suggestion-item empty";
    empty.textContent = state.query.length >= 2 ? "No results found." : "Type at least 2 characters to search.";
    searchSuggestions.appendChild(empty);
  }
}
function hideSearchSuggestions() {
  console.log("dropdown closed");
  searchSuggestions.hidden = true;
  searchSuggestions.replaceChildren();
  searchSuggestions.scrollTop = 0;
  state.focusSuggestionIndex = -1;
  state.suggestions = [];
}

function hasExactSuggestionMatch() {
  const query = state.query.trim().toLowerCase();
  return state.liveMovies.length === 1 && state.liveMovies[0].title.trim().toLowerCase() === query;
}

function selectSearchSuggestion(movie) {
  console.log("suggestion clicked", movie.title);
  state.query = movie.title;
  searchInput.value = movie.title;
  saveSearchHistory(movie.title);
  hideSearchSuggestions();
  state.suggestions = [];
  state.focusSuggestionIndex = -1;
  state.apiKey ? searchLiveMovies() : applyLocalSearchFallback();
}

async function loadPopularMovies() {
  if (!state.apiKey) return;

  searchController?.abort();
  searchController = null;
  clearSearchRecommendations();
  state.error = "";
  state.loading = state.liveMovies.length === 0;
  render();

  try {
    if (!state.genreMap.size) await loadGenreMap();
    const params = buildDiscoverParams();
    params.page = "1";
    state.page = 1;
    const data = await tmdbFetch("/discover/movie", params);
    state.liveMovies = (data.results || []).map(normalizeTmdbMovie);
    state.movieSource = "tmdb";
    state.totalPages = data.total_pages || 1;
    setApiStatus("Live movies loaded with applied filters.", "connected");
  } catch (error) {
    console.error("Could not load popular movies", error);
    setApiStatus(error.message || "Could not fetch movies. Showing sample movies.", "error");
    state.movieSource = "local";
    state.liveMovies = getLocalPopularMovies();
  } finally {
    state.loading = false;
    render();
  }
}

async function loadGenreMap() {
  try {
    const data = await tmdbFetch("/genre/movie/list");
    state.genreMap = new Map((data.genres || []).map((genre) => [genre.id, genre.name]));
    renderGenreFilters(data.genres || FALLBACK_GENRES);
  } catch (error) {
    console.error("Could not load genre list. Using fallback genres.", error);
    state.genreMap = new Map(FALLBACK_GENRES.map((genre) => [genre.id, genre.name]));
    renderGenreFilters(FALLBACK_GENRES);
  }
}

async function loadUpcomingMovies() {
  if (!state.apiKey) {
    upcomingState.textContent = "Live upcoming release dates are unavailable.";
    return;
  }

  upcomingState.textContent = "Loading upcoming movies...";
  try {
    if (!state.genreMap.size) await loadGenreMap();
    const today = new Date();
    const sixMonthsLater = new Date();
    sixMonthsLater.setMonth(sixMonthsLater.getMonth() + 6);
    const params = buildDiscoverParams();
    params.page = "1";
    params.sort_by = "popularity.desc";
    params["primary_release_date.gte"] = toTmdbDate(today);
    params["primary_release_date.lte"] = toTmdbDate(sixMonthsLater);
    const data = await tmdbFetch("/discover/movie", params);
    state.upcomingMovies = (data.results || []).map(normalizeTmdbMovie);
    state.upcomingSource = "tmdb";
    renderUpcoming();
  } catch (error) {
    console.error("Could not load upcoming movies", error);
    upcomingState.textContent = error.message || "Could not load upcoming movies. Showing sample movies instead.";
    state.upcomingSource = "local";
    state.upcomingMovies = sampleMovies.slice(0, 6);
    renderUpcoming();
  }
}

async function loadCategorySection(endpoint, grid, statusElement, titleLabel) {
  if (!state.apiKey) {
    statusElement.textContent = "API key required to load this section.";
    return;
  }

  statusElement.textContent = `Loading ${titleLabel}...`;
  try {
    const data = await tmdbFetch(endpoint, { page: "1" });
    const movies = (data.results || []).map(normalizeTmdbMovie).slice(0, 8);
    grid.replaceChildren(...movies.map((movie) => renderMovie(movie)));
    statusElement.hidden = movies.length > 0;
    statusElement.textContent = movies.length ? "" : `No ${titleLabel} movies found.`;
  } catch (error) {
    console.error(`Could not load ${titleLabel}`, error);
    statusElement.textContent = `Unable to load ${titleLabel} movies.`;
  }
}

function initializeCategorySections() {
  loadCategorySection("/trending/movie/day", trendingTodayGrid, trendingTodayState, "trending today");
  loadCategorySection("/trending/movie/week", trendingWeekGrid, trendingWeekState, "trending this week");
  loadCategorySection("/movie/top_rated", topRatedGrid, topRatedState, "top rated");
  loadCategorySection("/movie/now_playing", nowPlayingGrid, nowPlayingState, "now playing");
}

function resetFilters() {
  state.query = "";
  state.favorite = sampleMovies[0].title;
  state.genres.clear();
  state.language = "any";
  state.year = "any";
  state.rating = "any";
  state.runtime = "any";
  state.provider = "any";
  state.mood = "any";
  state.sort = "popularity.desc";
  state.movieSource = "local";
  state.liveMovies = getLocalPopularMovies();
  state.error = "";
  clearSearchRecommendations();

  searchInput.value = "";
  if (favoriteSelect) favoriteSelect.value = state.favorite;
  yearSelect.value = state.year;
  ratingSelect.value = state.rating;
  runtimeSelect.value = state.runtime;
  providerSelect.value = state.provider;
  languageSelect.value = state.language;
  sortSelect.value = state.sort;
  document.querySelector("input[name='mood'][value='any']").checked = true;
  document.querySelectorAll("#genreFilters input").forEach((input) => {
    input.checked = false;
  });
  hideSearchSuggestions();
  closeFilterPanel();
  render();
  if (state.apiKey) {
    loadDiscoverMovies(true);
    loadUpcomingMovies();
  }
}

function scoreMovie(movie) {
  const favorite = sampleMovies.find((item) => item.title === state.favorite) || sampleMovies[0];
  const favoriteGenreOverlap = movie.genres.filter((genre) => favorite.genres.includes(genre)).length;
  const selectedGenreOverlap = (movie.genreIds || []).filter((id) => state.genres.has(String(id))).length;
  const moodScore = state.mood === "any" || movie.mood === state.mood ? 18 : 0;
  const ratingScore = movie.rating * 7;
  const freshnessScore = movie.year ? Math.max(0, movie.year - 2000) / 2 : 0;
  const popularityScore = movie.popularity ? Math.min(18, movie.popularity / 20) : 0;
  const favoritePenalty = movie.title === favorite.title ? -24 : 0;

  return Math.max(0, Math.round(
    favoriteGenreOverlap * 17 +
    selectedGenreOverlap * 14 +
    moodScore +
    ratingScore +
    freshnessScore +
    popularityScore +
    favoritePenalty
  ));
}

function matchesLocalQuery(movie) {
  if (!state.query) return true;
  const query = state.query.toLowerCase();
  return [movie.title, movie.year, movie.mood, ...movie.genres].join(" ").toLowerCase().includes(query);
}

function matchesSelectedLanguage(movie) {
  return state.language === "any" || movie.languageCode === state.language;
}

function matchesMood(movie) {
  if (state.mood === "any") return true;
  const moodIds = getMoodGenreIds();
  return (movie.genreIds || []).some((id) => moodIds.has(String(id)));
}

function matchesSelectedGenres(movie) {
  if (state.genres.size === 0) return true;
  return (movie.genreIds || []).some((id) => state.genres.has(String(id)));
}

function matchesFilters(movie) {
  if (state.rating !== "any" && movie.rating < Number(state.rating)) return false;
  if (!matchesSelectedLanguage(movie)) return false;
  if (!matchesMood(movie)) return false;
  if (!matchesSelectedGenres(movie)) return false;
  if (state.year !== "any" && movie.year !== Number(state.year)) return false;
  return true;
}

function localSearchMovies(query) {
  const normalizedQuery = query.trim().toLowerCase();
  if (!normalizedQuery) return getLocalPopularMovies();

  const terms = normalizedQuery.split(/\s+/).filter(Boolean);

  return sampleMovies
    .map((movie) => {
      const haystack = [
        movie.title,
        movie.year,
        movie.language,
        movie.mood,
        movie.description,
        ...movie.genres
      ].join(" ").toLowerCase();
      const matchedTerms = terms.filter((term) => haystack.includes(term)).length;
      const exactTitle = movie.title.toLowerCase() === normalizedQuery ? 8 : 0;
      const startsWithTitle = movie.title.toLowerCase().startsWith(normalizedQuery) ? 4 : 0;
      const descriptionMatch = movie.description.toLowerCase().includes(normalizedQuery) ? 2 : 0;
      const genreMatch = movie.genres.some((genre) => genre.toLowerCase().includes(normalizedQuery)) ? 2 : 0;
      const languageMatch = movie.language.toLowerCase().includes(normalizedQuery) ? 1 : 0;
      const relevance = matchedTerms + exactTitle + startsWithTitle + descriptionMatch + genreMatch + languageMatch;
      return { movie, relevance };
    })
    .filter((item) => item.relevance > 0)
    .sort((a, b) => b.relevance - a.relevance || b.movie.rating - a.movie.rating || b.movie.year - a.movie.year)
    .map((item) => item.movie);
}

function findBestLocalSeed(query) {
  const normalizedQuery = query.trim().toLowerCase();
  if (!normalizedQuery) return sampleMovies[0];
  const terms = normalizedQuery.split(/\s+/).filter(Boolean);

  return sampleMovies
    .map((movie) => {
      const haystack = [
        movie.title,
        movie.language,
        movie.mood,
        movie.description,
        ...movie.genres
      ].join(" ").toLowerCase();
      const relevance = terms.reduce((score, term) => score + (haystack.includes(term) ? 1 : 0), 0);
      return { movie, relevance };
    })
    .sort((a, b) => b.relevance - a.relevance || b.movie.rating - a.movie.rating)[0]?.movie || sampleMovies[0];
}

function getLocalRelatedMovies(seedMovie) {
  if (!seedMovie) return [];
  return sampleMovies
    .filter((movie) => movie.title !== seedMovie.title)
    .filter((movie) => movie.languageCode === seedMovie.languageCode || movie.genres.some((genre) => seedMovie.genres.includes(genre)))
    .map((movie) => ({ ...movie, score: scoreMovie(movie) }))
    .sort((a, b) => b.score - a.score || b.rating - a.rating);
}

function scoreSearchResult(movie, query) {
  const normalizedQuery = query.trim().toLowerCase();
  const terms = normalizedQuery.split(/\s+/).filter(Boolean);
  const haystack = [
    movie.title,
    movie.year,
    movie.language,
    movie.mood,
    movie.description,
    ...movie.genres
  ].join(" ").toLowerCase();

  const exactTitle = movie.title.toLowerCase() === normalizedQuery ? 100 : 0;
  const startsWithTitle = movie.title.toLowerCase().startsWith(normalizedQuery) ? 60 : 0;
  const titleIncludes = movie.title.toLowerCase().includes(normalizedQuery) ? 30 : 0;
  const termMatches = terms.reduce((score, term) => score + (haystack.includes(term) ? 12 : 0), 0);

  return exactTitle + startsWithTitle + titleIncludes + termMatches + Math.min(20, movie.rating * 2) + Math.min(12, movie.popularity || 0);
}

function getRecommendations() {
  const source = state.liveMovies.length ? state.liveMovies : sampleMovies;

  return source
    .map((movie) => ({
      ...movie,
      score: state.query ? scoreSearchResult(movie, state.query) : scoreMovie(movie)
    }))
    .filter((movie) => matchesFilters(movie))
    .filter((movie) => !state.query || matchesLocalQuery(movie))
    .sort((a, b) => {
      if (state.query) {
        return b.score - a.score || b.rating - a.rating || b.year - a.year;
      }
      if (state.sort === "popular") return (b.popularity || 0) - (a.popularity || 0) || b.rating - a.rating || b.year - a.year;
      if (state.sort === "rating") return b.rating - a.rating || b.score - a.score;
      if (state.sort === "year") return b.year - a.year || b.score - a.score;
      return b.score - a.score || b.rating - a.rating;
    });
}

function formatDate(dateString) {
  if (!dateString) return "Release date TBA";
  const date = new Date(`${dateString}T00:00:00`);
  return date.toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" });
}

function toTmdbDate(date) {
  return date.toISOString().slice(0, 10);
}

function renderMovie(movie, options = {}) {
  const card = template.content.firstElementChild.cloneNode(true);
  const poster = card.querySelector(".poster");
  poster.src = movie.poster;
  poster.alt = `${movie.title} poster`;
  card.querySelector("h3").textContent = movie.title;
  card.querySelector(".score-pill").textContent = options.datePill ? formatDate(movie.releaseDate) : `${Math.min(99, movie.score || 0)}%`;
  card.querySelector(".meta").innerHTML = `<span class="release-date">${formatDate(movie.releaseDate)}</span> &bull; ${movie.rating.toFixed(1)} rating &bull; ${movie.language ? `${movie.language} &bull; ` : ""}${movie.year || "Year TBA"}`;
  card.querySelector(".description").textContent = movie.description;

  const tagRow = card.querySelector(".tag-row");
  movie.genres.slice(0, 4).forEach((genre) => {
    const tag = document.createElement("span");
    tag.textContent = genre;
    tagRow.appendChild(tag);
  });

  if (movie.popularity) {
    const tag = document.createElement("span");
    tag.textContent = `${movie.popularity} popularity`;
    tagRow.appendChild(tag);
  }

  card.querySelector(".details-button").addEventListener("click", () => showMovieDetails(movie));
  return card;
}

function showMovieDetails(movie) {
  dialogPoster.src = movie.poster;
  dialogPoster.alt = `${movie.title} poster`;
  dialogTitle.textContent = movie.title;
  dialogMeta.textContent = `${formatDate(movie.releaseDate)} | ${movie.rating.toFixed(1)} rating | ${movie.language || "N/A"} | ${movie.year || "Year TBA"}`;
  dialogDescription.textContent = movie.description;
  dialogTags.replaceChildren();
  movie.genres.forEach((genre) => {
    const tag = document.createElement("span");
    tag.textContent = genre;
    dialogTags.appendChild(tag);
  });
  movieDialog.showModal();
}

function render() {
  const recommendations = getRecommendations();
  const isLocalFallback = state.movieSource === "local";
  resultEyebrow.textContent = state.query ? "Search results" : "Popular";
  resultTitle.textContent = state.query ? `Results for "${state.query}"` : "Popular movies";

  if (state.loading) {
    movieGrid.innerHTML = "";
    emptyState.hidden = false;
    emptyState.textContent = state.query ? "Searching live movie data..." : "Loading live popular movies...";
  } else {
    movieGrid.replaceChildren(...recommendations.map((movie) => renderMovie(movie)));
    emptyState.hidden = recommendations.length > 0;
    emptyState.textContent = state.error
      ? state.error
      : state.query
      ? "No movies found"
      : "No movies match these filters yet. Try a lower rating or fewer genres.";
  }

  const best = recommendations[0];
  matchCount.textContent = recommendations.length;
  topScore.textContent = best ? `${Math.min(99, best.score)}%` : "0%";

  if (state.apiKey) {
    heroTitle.textContent = state.query
      ? (best ? `${isLocalFallback ? "Local" : "Live"} results for "${state.query}"` : "No movies found")
      : (isLocalFallback ? "Popular movies" : "Live popular movies");
    heroCopy.textContent = best
      ? `${best.title} releases ${formatDate(best.releaseDate)}. ${best.description}`
      : (state.error || "Try another movie title in the search box.");
    return;
  }

  if (best) {
    heroTitle.textContent = state.apiKey
      ? "Live upcoming data is connected. Search any movie title."
      : "Popular movies";
    heroCopy.textContent = state.apiKey
      ? "Use the search bar to fetch current movie records, or browse upcoming releases below."
      : `${best.title} is one of the top picks in the local catalogue with a ${best.rating.toFixed(1)} rating.`;
  }
}

function renderSearchRecommendations() {
  if (!state.query || state.query.length < 2) {
    searchRecommendationSection.hidden = true;
    searchRecommendationGrid.replaceChildren();
    searchRecommendationState.hidden = true;
    return;
  }

  searchRecommendationSection.hidden = false;
  searchRecommendationTitle.textContent = state.recommendationSeed
    ? `More like ${state.recommendationSeed}`
    : `Recommendations for "${state.query}"`;

  if (state.recommendationsLoading) {
    searchRecommendationGrid.replaceChildren();
    searchRecommendationState.hidden = false;
    searchRecommendationState.textContent = "Finding movies related to your search...";
    return;
  }

  const relatedMovies = state.searchRecommendations.slice(0, 12);

  searchRecommendationGrid.replaceChildren(...relatedMovies.map((movie) => renderMovie(movie)));
  searchRecommendationState.hidden = relatedMovies.length > 0;
  searchRecommendationState.textContent = relatedMovies.length
    ? ""
    : "No related recommendations found for this search yet.";
}

function renderUpcoming() {
  const upcomingMovies = state.upcomingMovies
    .filter(matchesSelectedLanguage)
    .filter(matchesSelectedGenres);
  const filteredUpcoming = upcomingMovies.filter(matchesFilters);

  if (!filteredUpcoming.length) {
    upcomingGrid.innerHTML = "";
    upcomingState.textContent = state.apiKey && state.upcomingSource === "tmdb"
      ? "No upcoming movies matched the selected filters."
      : "Live upcoming release dates are unavailable. Showing local movies when filters match.";
    return;
  }

  upcomingGrid.replaceChildren(...upcomingMovies.slice(0, 12).map((movie) => renderMovie(movie, { datePill: true })));
  upcomingState.textContent = state.upcomingSource === "tmdb"
    ? `Showing ${Math.min(12, upcomingMovies.length)} upcoming movies.`
    : `Showing ${Math.min(12, upcomingMovies.length)} local fallback movies because upcoming movie service is unavailable.`;
}

applyTheme(localStorage.getItem(THEME_STORAGE) || "light");
setupControls();
initializeCategorySections();
render();
renderUpcoming();
  if (state.apiKey) {
    setApiStatus("Showing popular movies. Loading live movie data in the background...", "connected");
  loadPopularMovies();
  loadUpcomingMovies();
} else {
  state.movieSource = "local";
  state.upcomingSource = "local";
  setApiStatus("Add an API key in config.js to load live movies. Showing local sample movies for now.");
}
