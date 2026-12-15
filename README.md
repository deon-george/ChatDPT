# ChatDPT

An English-language React 18 portfolio. Questions are matched locally against résumé sections and project aliases. There is no remote inference or analytics. Answers are extracts and templates. Unrecognized questions can miss matches or return a related section.

## Run locally

Use Node 22.12+ and npm. From this directory run

```sh
npm ci
npm run dev
```

Open the address Vite prints (normally http://localhost:5173). Run `npm test` for retrieval and React rendering tests. Run `npm run build` then `npm run preview` to inspect the production build.

## Update the résumé

Replace deonGeorge.pdf at the root. Install Poppler tools (Fedora `sudo dnf install poppler-utils`, Ubuntu `sudo apt install poppler-utils`, macOS `brew install poppler`). Restart the dev command or run the build. The extractor expects the original headings, bullet layout and one link after each project. Check src/resume.json for the correct link ordering and review aliases, roles and tests after changes. Commit both PDF and generated JSON. Without Poppler a build can reuse the JSON only when its SHA-256 digest matches the PDF.

## Publish

Use Vite on Vercel with npm run build and dist as the output directory. The PDF, phone number, profile URLs and extracted data will be public. Chat history stays in localStorage on each browser until cleared via the trash icon next to Recent chats. Anyone sharing that browser profile can see it.

The home screen opens a fresh chat. Use + for topics, Ideas for a sample question, and the blue waveform to read the introduction or latest reply aloud. Optional dictation uses the browser speech recognition service, which may send audio to its provider. Support depends on browser and microphone permissions.

## GitHub stats

Select GitHub stats in the sidebar or ask "Show my contributions". github-profile.md is the GitHub profile source. scripts/profile.js reads the image URLs and technology names when dev, build or test starts. Keep src/github.json for builds without the profile source.

The browser requests third-party cards when the analytics reply opens. Providers control refresh times and availability. Loading the profile views badge can increment its counter. No API token is needed. Add profile-trophies.svg at the project root to use a local trophy image instead of the profile repository version.

## Named portfolio images

Add PNG, JPG, JPEG, WEBP or GIF files to `Images/`. The app derives searchable names from each filename and shows the matching image when a question includes that name (for example, `show my friends` matches `friends.png`). `npm run dev`, `npm test` and `npm run build` copy the image files to `public/images` and regenerate `src/images.json`. Use meaningful filenames with distinctive words to make matching predictable.

## Web search

The globe beside the input switches between Auto (search when relevant), On (search the web and GitHub), and Off (local answers). The choice persists in this browser. ChatDPT sends up to eight keywords to the same-origin `/api/search` endpoint. Serper searches the public web and returns source links. Questions about GitHub can use the dedicated GitHub API search. Chat history stores snapshots of results.

Run npm run dev or npm run preview to serve the app and API together. For Vercel deploy the full project with the Vite preset, including api/ and server/. Serving dist alone does not provide the endpoint.

- GitHub uses the public profile and up to 100 most recently pushed owned public repositories. It can supplement a matching repository with a README excerpt or latest commit. GITHUB_TOKEN is optional.
- For web search, put `SERPER_API_KEY` in `.env.local` and restart Vite. In Vercel, set it under project environment variables and redeploy. Results are cached per running server for ten minutes.

Never put API credentials in VITE_ variables. The API limits requests per running instance. For public deployments configure provider quotas and hosting rate limits as well.

## Current weather

Set `WEATHER_API_KEY` in `.env.local` and restart Vite. For a Vercel deployment, set the same server environment variable and redeploy. Get a key from [WeatherAPI.com](https://www.weatherapi.com/). Ask “Weather in Kottayam” or ask “How’s the weather?” and reply with a city. Weather looks up current conditions in Celsius through its own endpoint, regardless of the profile search setting.
