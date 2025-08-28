# Mission Control Firebase Setup
## Created by Kori Willis - August 23, 2025

## Firebase Project Setup

1. **Create new Firebase project:**
   - Project name: `mission-control-blacksite`
   - Project ID: `mission-control-blacksite`
   - Analytics: Disabled for now

2. **Enable Services:**
   - Firestore Database
   - Authentication (Anonymous for now)

## Firestore Collections Schema

### tasks
```javascript
{
  id: string,           // Auto-generated
  title: string,
  description: string,
  assignee: string,     // agent ID like 'fred', 'milo', 'kori'
  status: 'todo' | 'inprogress' | 'done',
  priority: 'low' | 'medium' | 'high',
  createdAt: timestamp,
  updatedAt: timestamp,
  createdBy: string,    // who created this task
  project: string       // optional project association
}
```

### conversations
```javascript
{
  agentId: string,      // agent identifier
  messages: [{
    role: 'user' | 'assistant',
    content: string,
    timestamp: timestamp
  }],
  lastUpdated: timestamp
}
```

### usage
```javascript
{
  agentId: string,
  date: string,         // YYYY-MM-DD format
  tokens: number,
  cost: number,
  model: string,
  timestamp: timestamp
}
```

### agents
```javascript
{
  id: string,           // 'fred', 'milo', 'kori', etc.
  name: string,         // Full name
  role: string,         // Job title
  avatar: string,       // Avatar URL/path
  model: string,        // OpenRouter model ID
  status: 'active' | 'inactive'
}
```

## Security Rules

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Allow all reads for now (will add auth later)
    match /{document=**} {
      allow read: if true;
      allow write: if true; // Temporary - will require auth
    }
  }
}
```

## Service Account Setup

1. Generate service account key from Firebase Console
2. Download JSON credentials
3. Add to Cloudflare Worker environment variables

## Worker Environment Variables Needed

```
FIREBASE_PROJECT_ID=mission-control-blacksite
FIREBASE_CLIENT_EMAIL=[from service account]
FIREBASE_PRIVATE_KEY=[from service account]
```
