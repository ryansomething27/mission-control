# Mission Control Firebase Setup Guide
## Created by Kori Willis - August 23, 2025

## Step 1: Create Project in Firebase Console

1. Click "Create a new Firebase project"
2. Name: `mission-control-blacksite` 
3. Project ID: `mission-control-blacksite` (or let it auto-generate)
4. Disable Google Analytics (for now)
5. Click "Create Project"

## Step 2: Enable Services

Once project is created:

1. **Firestore Database**
   - Go to Firestore Database
   - Click "Create Database"
   - Start in Production Mode
   - Choose location: `us-central1` or nearest
   - Click "Enable"

2. **Authentication** 
   - Go to Authentication
   - Click "Get Started"
   - Enable "Anonymous" for now (we'll add real auth later)

## Step 3: Get Configuration

1. Go to Project Settings (gear icon)
2. Under "Your apps", click "Web" icon (</>)
3. Register app as "Mission Control"
4. Copy the firebaseConfig object

## Step 4: Generate Service Account

1. Go to Project Settings → Service Accounts
2. Click "Generate new private key"
3. Save the JSON file as `mission-control-service-account.json`

## Step 5: Add to Cloudflare Worker

In Cloudflare Dashboard:
1. Go to Workers & Pages
2. Find `mission-control-production`
3. Settings → Variables
4. Add these environment variables:

```
FIREBASE_PROJECT_ID = mission-control-blacksite
FIREBASE_API_KEY = [from service account or web config]
```

For full service account auth, you'll need:
```
FIREBASE_CLIENT_EMAIL = [from service account JSON]
FIREBASE_PRIVATE_KEY = [from service account JSON]
```

## Step 6: Initialize Collections

Run this in Firestore Console or use Admin SDK:

```javascript
// Initial collections to create:
const collections = [
  'tasks',
  'projects', 
  'agents',
  'conversations',
  'usage',
  'comments',
  'activity',
  'notifications',
  'sprints',
  'boards',
  'labels',
  'templates'
];

// Create with proper indexes as defined in firebase-schema.js
```

## Step 7: Deploy Updated Worker

```bash
cd C:\Projects\mission-control-react\mission-control-worker
wrangler deploy
```

## Step 8: Update React App Config

The Firebase config is already in:
`C:\Projects\mission-control-react\src\config\firebase.ts`

Just update with your actual values from Step 3.

---

Once this is done, Mission Control will have full persistence!
