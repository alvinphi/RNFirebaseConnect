# 🏗️ System Architecture

## High-Level Architecture Diagram

```
┌─────────────────────────────────────────────────────────────────┐
│                     React Native App (Frontend)                 │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │                      App.tsx                             │  │
│  │  ├─ Auth State Management                               │  │
│  │  ├─ User Session Handling                               │  │
│  │  └─ Screen Routing (Login / TodoList)                   │  │
│  └──────────────────────────────────────────────────────────┘  │
│           ▼                              ▼                       │
│  ┌──────────────────┐      ┌──────────────────────────────┐    │
│  │   Login Screen   │      │   TodoListScreen.tsx         │    │
│  │  (Google OAuth)  │      │  ├─ Display todos            │    │
│  └──────────────────┘      │  ├─ Create/Edit/Delete UI    │    │
│                             │  ├─ Real-time updates       │    │
│                             │  └─ Statistics              │    │
│                             └──────────────────────────────┘    │
└──────────────────────────────────────────────────────────────────┘
         │                              │
         │ Google Auth                  │ todoService.ts
         │                              │
         ▼                              ▼
┌──────────────────────┐    ┌──────────────────────────────────┐
│  Firebase Auth       │    │   Firebase Firestore             │
│  ├─ Google OAuth 2.0 │    │  ┌────────────────────────────┐ │
│  ├─ Token Management │    │  │ collections/documents      │ │
│  └─ Session Control  │    │  │ ├─ users/{userId}          │ │
└──────────────────────┘    │  │ │  ├─ displayName          │ │
                             │  │ │  ├─ email                │ │
                             │  │ │  └─ timestamps           │ │
                             │  │                             │ │
                             │  │ ├─ todos/{todoId}          │ │
                             │  │ │  ├─ title                │ │
                             │  │ │  ├─ description          │ │
                             │  │ │  ├─ completed            │ │
                             │  │ │  ├─ userId               │ │
                             │  │ │  └─ timestamps           │ │
                             │  │                             │ │
                             │  └────────────────────────────┘ │
                             │                                  │
                             │ Firestore Security Rules:       │
                             │ ├─ Users: Own data only        │
                             │ ├─ Todos: userId matching      │
                             │ ├─ Validation on write         │
                             │ └─ Real-time sync              │
                             └──────────────────────────────────┘
```

---

## Data Flow Diagram

### Authentication Flow
```
User Opens App
    │
    ▼
Check if user already logged in?
    │
    ├─ YES ──▶ Restore session (silent sign-in)
    │              │
    │              ▼
    │         Initialize user profile
    │              │
    │              ▼
    │         Show TodoListScreen
    │
    └─ NO ──▶ Show Login Screen
                 │
                 ▼
            User clicks "Login with Google"
                 │
                 ▼
            Google OAuth Sign-In
                 │
                 ▼
            Get ID Token from Google
                 │
                 ▼
            Authenticate with Firebase
                 │
                 ▼
            Create user in Firestore (/users/{uid})
                 │
                 ▼
            Show TodoListScreen
```

---

## Todo Operations Flow

### Create Todo
```
User enters title + description
    │
    ▼
Click "Create" button
    │
    ▼
TodoService.createTodo()
    │
    ├─ Validate title (not empty, 1-100 chars)
    ├─ Validate description (max 500 chars)
    │
    ▼
Send to Firestore (/todos)
    │
    ▼
Firestore Security Rules check:
    ├─ User authenticated? ✓
    ├─ userId matches current user? ✓
    ├─ All fields valid? ✓
    │
    ▼
Document created in Firestore
    │
    ▼
Real-time listener updates UI
    │
    ▼
New todo appears in TodoListScreen
```

### Read Todos (Real-time)
```
TodoListScreen mounts
    │
    ▼
Call TodoService.subscribeTodos()
    │
    ▼
Set up onSnapshot listener:
    where userId == current user
    orderBy createdAt DESC
    │
    ▼
Listen for changes on user's todos
    │
    ▼
When change detected:
    ├─ Map Firestore docs to Todo objects
    │
    ▼
Update local state
    │
    ▼
Re-render TodoListScreen
    │
    ▼
User sees updated list instantly
```

### Update Todo
```
User clicks "Edit" button
    │
    ▼
Modal opens with todo details
    │
    ▼
User modifies title/description/status
    │
    ▼
Click "Update" button
    │
    ▼
TodoService.updateTodo()
    │
    ├─ Verify user owns this todo
    ├─ Validate new values
    │
    ▼
Send update to Firestore
    │
    ▼
Firestore Security Rules check:
    ├─ User authenticated? ✓
    ├─ User owns todo? ✓
    ├─ All fields valid? ✓
    ├─ userId unchanged? ✓
    │
    ▼
Document updated in Firestore
    │
    ▼
Real-time listener detects change
    │
    ▼
TodoListScreen updates
```

### Delete Todo
```
User clicks "Delete" button
    │
    ▼
Confirmation alert shown
    │
    ▼
User confirms deletion
    │
    ▼
TodoService.deleteTodo()
    │
    ├─ Verify user owns this todo
    │
    ▼
Send delete request to Firestore
    │
    ▼
Firestore Security Rules check:
    ├─ User authenticated? ✓
    ├─ User owns todo? ✓
    │
    ▼
Document deleted from Firestore
    │
    ▼
Real-time listener detects deletion
    │
    ▼
TodoListScreen updates
```

---

## Security Layer Architecture

```
┌────────────────────────────────────────────────────────────┐
│ 1. Client-Side Validation (TodoService)                   │
│ ├─ Input validation (length, format)                      │
│ ├─ Null checks                                            │
│ └─ Type checking (TypeScript)                             │
└────────────────────────────────────────────────────────────┘
                    │
                    ▼ (Network Request)
┌────────────────────────────────────────────────────────────┐
│ 2. Firebase Authentication Layer                          │
│ ├─ Verify user is authenticated (request.auth != null)   │
│ ├─ Extract user UID (request.auth.uid)                   │
│ └─ Validate authentication token                         │
└────────────────────────────────────────────────────────────┘
                    │
                    ▼ (Firestore Request)
┌────────────────────────────────────────────────────────────┐
│ 3. Firestore Security Rules Layer                         │
│ ├─ Check if user is authenticated                        │
│ ├─ Verify ownership (userId == request.auth.uid)         │
│ ├─ Validate field types and values                       │
│ ├─ Check field length constraints                        │
│ └─ Prevent unauthorized operations                       │
└────────────────────────────────────────────────────────────┘
                    │
                    ▼
┌────────────────────────────────────────────────────────────┐
│ 4. Database (Firestore)                                   │
│ ├─ Only stores data for authorized users                 │
│ ├─ Automatic encryption at rest                          │
│ └─ Audit logs of all operations                          │
└────────────────────────────────────────────────────────────┘
```

---

## Real-Time Synchronization

```
TodoService.subscribeTodos()
    │
    ▼
Firestore onSnapshot() listener
    │
    ├─ Initial snapshot (all matching docs)
    │
    ▼
Cache current todos locally
    │
    ▼
Update UI immediately
    │
    ▼
Listen for future changes:
    ├─ Document added
    ├─ Document modified
    └─ Document deleted
    │
    ▼
When change detected:
    ├─ Fetch updated documents
    ├─ Update local cache
    ├─ Re-render UI
    │
    ▼
User sees changes instantly
(with no page refresh needed)
```

---

## Type Flow (TypeScript)

```
┌─────────────────────────────────────┐
│ Types defined in todoService.ts     │
│ ├─ Todo interface                   │
│ ├─ CreateTodoInput interface        │
│ └─ All service methods typed        │
└─────────────────────────────────────┘
           │
           ▼
┌─────────────────────────────────────┐
│ TodoListScreen.tsx                  │
│ ├─ Receives typed props             │
│ ├─ State typed with generics        │
│ ├─ Event handlers typed             │
│ └─ All operations type-safe         │
└─────────────────────────────────────┘
           │
           ▼
TypeScript Compiler
           │
           ▼
Catch errors at compile time
(Not at runtime!)
```

---

## Deployment Flow

```
Local Development
    │
    ▼
Code completed & tested
    │
    ▼
Deploy security rules:
    firebase deploy --only firestore:rules
    │
    ▼
Build app:
    npm run android / npm run ios
    │
    ▼
Test on device
    │
    ▼
Publish to stores
```

---

This architecture ensures:
✅ **Security** - Multiple validation layers
✅ **Performance** - Real-time sync without polling
✅ **Reliability** - Type-safe code with TypeScript
✅ **Scalability** - Firestore handles growth automatically
✅ **User Privacy** - Data isolation and encryption
