# Iqnity Sales Backend

Backend API untuk aplikasi Iqnity Sales.

## Features
- Order management via WhatsApp (Fonnte API)
- Payment status tracking
- QRIS payment integration

## Environment Variables
```
FONNTE_API_KEY=your_fonnte_api_key
OWNER_NUMBER=6281286511080
PORT=3001
```

## Deploy to Railway

1. Push this repo to GitHub
2. Connect Railway to your GitHub repo
3. Railway will auto-detect Node.js and deploy
4. Set environment variables in Railway dashboard
5. Get your deployment URL

## Local Development
```bash
npm install
npm start
```

Server will run on http://localhost:3001
