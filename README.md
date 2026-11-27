# QueueEase — Smart Campus Token Management

A React + Vite frontend prototype for campus service queues (Canteen, Computer Lab, College Office).

## Features
- Generate student tokens
- Select separate service counters
- Call the next waiting token
- Mark the serving token complete
- Estimate waiting time (3 minutes per waiting student)
- Queue statistics and status table
- Saves queue data in browser localStorage

## Requirements
- Node.js LTS
- npm

## Run locally
Open a terminal in the folder containing `package.json` and run:

```bash
npm install
npm run dev
```

Open the local URL printed by Vite (usually http://localhost:5173/).

## Build

```bash
npm run build
```

## Note
This is a frontend demo. localStorage is specific to the browser/device and does not synchronize tokens across students or computers. A shared production system needs a backend and database.
