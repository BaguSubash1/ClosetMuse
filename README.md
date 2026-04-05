# ClosetMuse

An AI-powered outfit recommendation app. Add your wardrobe, let Claude analyse the colours from your photos, then generate smart outfit combinations tailored to the weather, occasion, and time of day.

## Features

- **Wardrobe management** — add clothing items with photos, organised by category (tops, bottoms, shoes, accessories)
- **AI colour detection** — Claude reads the colour of each garment directly from the uploaded photo using computer vision
- **Smart outfit generation** — Claude suggests 5 outfit combos with colour harmony reasoning
- **Context-aware recommendations** — outfits are tailored to:
  - 🌤 **Weather** — auto-detected from your location via wttr.in
  - 👔 **Occasion** — Casual, Work, Formal, Date Night, Outdoor, Party, Workout
  - 🕐 **Time of day** — Morning, Afternoon, Evening, Night (pre-selected from current time)

## Tech Stack

| Layer | Stack |
|---|---|
| Frontend | React 18, Vite, Tailwind CSS, React Router |
| Backend | Node.js, Express |
| AI | Anthropic Claude API (vision + text) |
| Storage | Local JSON file + uploaded images on disk |

## Getting Started

### Prerequisites

- Node.js 18+
- An [Anthropic API key](https://console.anthropic.com)

### Installation

```bash
# Clone the repo
git clone https://github.com/BaguSubash1/ClosetMuse.git
cd ClosetMuse

# Install all dependencies
npm run install:all
```

### Configuration

Create a `.env` file in the project root:

```
ANTHROPIC_API_KEY=your_api_key_here
```

### Running the app

```bash
npm run dev
```

- Frontend: http://localhost:5173
- Backend: http://localhost:3001

## Project Structure

```
ClosetMuse/
├── client/                  # React frontend
│   └── src/
│       ├── components/
│       │   ├── AddClothingModal.jsx   # Add items with photo upload
│       │   ├── ClothingCard.jsx       # Wardrobe item card
│       │   ├── GenerateModal.jsx      # Weather / occasion / time picker
│       │   └── OutfitCard.jsx         # Outfit suggestion card
│       └── pages/
│           ├── Wardrobe.jsx           # Main wardrobe page
│           └── Outfits.jsx            # Generated outfits page
├── server/
│   └── index.js             # Express API + Claude integration
├── .env                     # API key (not committed)
└── package.json             # Root scripts
```

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/wardrobe` | Fetch all clothing items |
| `POST` | `/api/wardrobe` | Add item (multipart, detects colour via Claude vision) |
| `DELETE` | `/api/wardrobe/:id` | Remove item |
| `POST` | `/api/generate-outfits` | Generate 5 outfit suggestions from wardrobe + context |

## Notes

- Clothing data is stored in `server/wardrobe.json` and uploaded images in `server/uploads/` — both are gitignored
- The app uses `claude-opus-4-6` for colour detection and `claude-sonnet-4-0` for outfit generation
