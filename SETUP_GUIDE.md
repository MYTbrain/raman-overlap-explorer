# Raman Mode Overlap Explorer — Local Setup Guide

This guide walks you through setting up the Raman Mode Overlap Explorer on your local machine or a new GitHub repository.

## Prerequisites

- **Node.js** 18+ and **pnpm** (or npm)
- **Git**
- GitHub account (for remote repository)

## Step 1: Clone or Download the Project

### Option A: Clone from Manus (if you have the project files)
```bash
git clone <manus-project-url> raman-overlap-explorer
cd raman-overlap-explorer
```

### Option B: Download the project files from Manus Management UI
1. Go to the Manus Management UI → Code panel
2. Click "Download all files"
3. Extract the ZIP file
4. Navigate to the directory:
```bash
cd raman-overlap-explorer
```

## Step 2: Install Dependencies

```bash
pnpm install
# or if using npm:
npm install
```

## Step 3: Start the Development Server

```bash
pnpm dev
# or npm run dev
```

The app will be available at `http://localhost:3000`

## Step 4: Create a GitHub Repository

1. Go to [github.com/new](https://github.com/new)
2. Create a new **private** repository named `raman-overlap-explorer`
3. Do NOT initialize with README, .gitignore, or license (we already have them)

## Step 5: Push to GitHub

From the project root directory:

```bash
# Initialize git (if not already done)
git init

# Add all files
git add .

# Create initial commit
git commit -m "Initial commit: Raman Mode Overlap Explorer with spectral, matrix, scatter, table, and electrodynamic properties tabs"

# Add GitHub as remote
git remote add origin https://github.com/YOUR_USERNAME/raman-overlap-explorer.git

# Push to GitHub
git branch -M main
git push -u origin main
```

Replace `YOUR_USERNAME` with your actual GitHub username.

## Step 6: Verify the Setup

1. Visit your GitHub repository: `https://github.com/YOUR_USERNAME/raman-overlap-explorer`
2. Confirm all files are present
3. Run locally: `pnpm dev` and test all tabs and export functions

## Project Structure

```
raman-overlap-explorer/
├── client/
│   ├── src/
│   │   ├── pages/
│   │   │   ├── Home.tsx          # Main app with all tabs and export handlers
│   │   │   └── NotFound.tsx
│   │   ├── components/
│   │   │   └── ui/               # shadcn/ui components
│   │   ├── lib/
│   │   │   ├── ramanData.ts       # Bismuth & magnesium compound data
│   │   │   ├── electroData.ts     # Electrodynamic properties & insights
│   │   │   └── utils.ts
│   │   ├── contexts/
│   │   ├── App.tsx
│   │   ├── main.tsx
│   │   └── index.css              # Global styles with dark lab theme
│   ├── index.html
│   └── public/
├── server/
│   └── index.ts                   # Static server (minimal)
├── package.json
├── pnpm-lock.yaml
├── tsconfig.json
└── vite.config.ts
```

## Key Features

- **Spectral View**: Frequency ruler with dual cm⁻¹ and THz scales; glowing mode lines for all compounds
- **Overlap Matrix**: Heatmap showing which compound pairs have overlapping modes
- **Scatter Plot**: Dual-axis display (Bi cm⁻¹ on X, Mg cm⁻¹ on left Y, Mg THz on right Y)
- **Mode Table**: Complete sortable list of all 56 overlapping pairs with symmetry and vibrational assignments
- **Electrodynamic Properties**: Frequency-specific insights into electrodynamic phenomena at each overlap
- **Frequency Range Slider**: Filter all tabs by cm⁻¹ or THz band
- **Export Options**:
  - **CSV**: Filtered overlaps with both frequency units and electrodynamic annotations
  - **JSON**: Structured data with nested compound objects and full insight details
  - **Offline HTML**: Complete interactive tool that works without internet
  - **Print View**: White-background optimized layout for lab notebooks

## Development Workflow

### Running Locally
```bash
pnpm dev
```

### Building for Production
```bash
pnpm build
```

### Type Checking
```bash
pnpm check
```

### Formatting Code
```bash
pnpm format
```

## Customization

### Changing the Theme
Edit `client/src/index.css` to modify the dark lab theme colors (OKLCH format):
- Primary colors: `--primary`, `--primary-foreground`
- Accent colors: `--accent`, `--accent-foreground`
- Background: `--background`, `--foreground`

### Adding New Compounds
Edit `client/src/lib/ramanData.ts`:
1. Add the compound to `bismuthCompounds` or `magnesiumCompounds`
2. Include all Raman modes (frequency in cm⁻¹, symmetry, assignment)
3. Update `allOverlaps` if new overlaps exist

### Adding Electrodynamic Insights
Edit `client/src/lib/electroData.ts`:
1. Add mode insights to `modeInsights` object
2. Add compound properties to `electroProperties` object
3. Add pair-specific insights to `pairProperties` object

## Deployment

### Deploy to Manus
1. Click "Publish" in the Manus Management UI
2. Choose a custom domain or use the auto-generated `xxx.manus.space` domain

### Deploy to Vercel, Netlify, or Other Platforms
1. Push to GitHub
2. Connect your GitHub repo to your hosting platform
3. Set build command: `pnpm build`
4. Set output directory: `dist`

## Troubleshooting

### Port 3000 already in use
```bash
pnpm dev -- --port 3001
```

### Dependencies not installing
```bash
rm -rf node_modules pnpm-lock.yaml
pnpm install
```

### TypeScript errors
```bash
pnpm check
```

### Hot reload not working
Restart the dev server: `Ctrl+C` then `pnpm dev`

## Support & Questions

For issues or feature requests, refer to the project README or create a GitHub issue in your repository.

---

**Last Updated**: July 2026  
**Project**: Raman Mode Overlap Explorer v1.0  
**Tech Stack**: React 19 + TypeScript + Tailwind CSS 4 + Recharts + shadcn/ui
