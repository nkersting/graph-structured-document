# Tree-Based Immersive Presentations — On-Prem Install

<img width="1901" height="873" alt="image" src="https://github.com/user-attachments/assets/cc507c03-5834-49b1-93de-ff52b99ace85" />

Features:
- Simultaneous 2D / 3D view
- Live editing
- AI tree/branch generation
- PPT import
- Voiceover for Accessibility

## Requirements

- Node.js 18 or newer (20 LTS recommended) — https://nodejs.org
- npm (comes with Node.js)
- Git (optional, to clone the repository)

## Install

```bash
git clone <your-repo-url> presentations
cd presentations
cp .env.example .env
npm install
```

The `.env` file holds the app's Supabase and map settings. Without it the build succeeds but the app shows a blank page.

## Run

```bash
npm start
```

This builds the app and serves it at **http://localhost:5050**. Open that address in your browser and the app appears right away.

### Development mode (live reload)

```bash
npx vite --port 5050
```

### Make it reachable from other machines on your network

```bash
npm run build
npx vite preview --port 5050 --strictPort --host 0.0.0.0
```

Then open `http://<server-ip>:5050` from any machine on the network.

### Serve the built files with any web server

`npm run build` writes a static site to `dist/`. You can serve it with nginx, Apache, IIS, etc. Configure the server so unknown paths return `index.html` (single-page app fallback), e.g. for nginx:

```nginx
server {
  listen 5050;
  root /path/to/presentations/dist;
  location / { try_files $uri /index.html; }
}
```

## Your own presentation content

1. Create your own `knowledge.json` (an LLM can draft it from the example in `data/`) and put its images in a folder under `public/examples/<YourProject>/`.
2. Reference images with a leading `/`, e.g. `/examples/MyProject/photo.png`.
3. Load it from the app, or copy it to `public/data/knowledge.json` to make it the default.
4. Rebuild (`npm start`) after changing files in `public/`.

In Chrome or Edge you can also open a local data folder directly from the app.

### Knowledge file format

Generated and saved files use **schema 1.0**, as defined by `migrate_schema.py`:

- `document`: UUID, title, description, language and metadata.
- `graph`: `rootNodeId`, a `nodes` array with UUIDs and `content`, and `edges` keyed by source UUID then target UUID.
- `extensions.rendererSpecificProperties`: rendering settings such as `space`.
- Content items store image/media paths in `properties.icon`, text in `properties.title` and `properties.notes`, and links in `properties.source_url`.

Both `public/data/knowledge.json` and `data/knowledge.json` have been converted. Existing nodes/connections files remain loadable; saving writes schema 1.0.

To convert an existing nodes/connections file yourself (Python 3 required):

```bash
python3 migrate_schema.py old-knowledge.json -o knowledge.json
```

The default edge format preserves weight, relation and note attributes. Optional node positions, hints and renderer settings are preserved too.

## Notes

- AI topic generation and museum collection search use online services, so they need an internet connection. Everything else (viewing, editing, 2D/3D navigation, PowerPoint import) runs locally.
- Port in use? Change `5050` in the `start` script in `package.json`.

## Troubleshooting

| Problem | Fix |
| --- | --- |
| `npm install` fails | Update Node.js to 18+ and delete `node_modules` and `package-lock.json`, then retry |
| Blank page after refresh on nginx/Apache | Add the `index.html` fallback shown above |
| Port 5050 busy | Change the port in the `start` script in `package.json` |
