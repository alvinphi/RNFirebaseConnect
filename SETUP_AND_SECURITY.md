# Todo List App - Setup Guide & Security Documentation

## 🎯 Overview

This is a secure, user-specific Todo List application built with React Native, Firebase Authentication, and Firestore. Each logged-in user automatically gets their own todo list with full CRUD (Create, Read, Update, Delete) capabilities.

---

## 📋 Features

### User Management
- ✅ Google Sign-In authentication
- ✅ Automatic user profile creation in Firestore
- ✅ Secure logout with session cleanup
- ✅ Session persistence using silent sign-in

### Todo Management
- ✅ **Create** - Add new todos with title and description
- ✅ **Read** - View all personal todos in real-time
- ✅ **Update** - Edit todo title, description, and completion status
- ✅ **Delete** - Remove individual todos with confirmation
- ✅ Real-time synchronization with Firestore
- ✅ Todo statistics (total, completed, pending)

### Security Features
- 🔒 User authentication via Google OAuth 2.0
- 🔒 Data isolation - Users can only access their own todos
- 🔒 Firestore Security Rules with strict validation
- 🔒 Input validation and sanitization
- 🔒 Timestamp tracking (createdAt, updatedAt)
- 🔒 Secure ownership verification on all operations

---

## 🛠️ Installation & Setup

### 1. Install Dependencies

```bash
npm install
# or
yarn install
```

This will install the new Firestore dependency added to package.json:
- `@react-native-firebase/firestore` - For database operations

### 2. Firebase Project Configuration

Ensure your Firebase project is properly configured:

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Select your project
3. Enable **Google Sign-In** in Authentication
4. Create a **Firestore Database** in test mode initially
5. Deploy the security rules (see section below)

### 3. Deploy Firestore Security Rules

**Option A: Using Firebase CLI**
```bash
# Install Firebase CLI if not already installed
npm install -g firebase-tools

# Login to Firebase
firebase login

# Deploy rules
firebase deploy --only firestore:rules
```

**Option B: Manual deployment via Console**
1. Go to Firestore -> Rules tab
2. Copy the content of `firestore.rules`
3. Paste into the editor
4. Click "Publish"

### 4. Start the Application

```bash
npm start
# For Android
npm run android
# For iOS
npm run ios
```

---

## 📁 Project Structure

```
connectfirebase/
├── App.tsx                          # Main app component with auth flow
├── services/
│   └── todoService.ts              # Firestore CRUD operations
├── screens/
│   └── TodoListScreen.tsx          # Todo list UI and interactions
├── firestore.rules                 # Firestore security rules
├── package.json                     # Dependencies
├── android/                         # Android native code
├── app.json                         # App configuration
└── README.md                        # This file
```

---

## 🔐 Security Implementation

### User Authentication
- Uses Firebase Authentication with Google OAuth 2.0
- Only authenticated users can access todos
- Session tokens are automatically managed by Firebase

### Data Isolation
- Each todo is tagged with `userId` (the creator's uid)
- Firestore queries filter by current user's uid
- Users can only read/write/delete their own todos

### Firestore Security Rules

The `firestore.rules` file contains comprehensive security rules:

#### Users Collection (`/users/{userId}`)
```
- Read: User can only read their own profile
- Create/Update: User can only create/update their own profile
- Delete: Disabled to preserve user history
```

#### Todos Collection (`/todos/{todoId}`)
```
- Read: User can only read todos where userId == their uid
- Create: 
  * User must be authenticated
  * userId must match the authenticated user
  * Title: required, 1-100 characters
  * Description: optional, max 500 characters
  * completed: must be boolean
  * Timestamps: must be valid

- Update:
  * User must be authenticated
  * User must own the todo
  * userId cannot be changed
  * All field validations apply
  
- Delete:
  * User must be authenticated
  * User must own the todo
```

### Input Validation

The `todoService.ts` implements client-side validation:

```typescript
// Title validation
if (!input.title.trim()) {
  throw new Error('Todo title cannot be empty');
}

// Ownership verification before any operation
async getTodoById(todoId: string) {
  // ... fetch todo
  if (todo.userId !== userId) {
    throw new Error('Unauthorized: You do not own this todo');
  }
}
```

### Data Privacy

- No sensitive information is stored unencrypted
- User data is only transmitted over HTTPS
- Firestore automatically encrypts data at rest
- Real-time listener only subscribes to user's own todos

---

## 📱 API Reference

### TodoService Methods

#### `initializeUserProfile(displayName?: string, email?: string): Promise<void>`
Initializes a user profile in Firestore after login.

```typescript
await todoService.initializeUserProfile('John Doe', 'john@example.com');
```

#### `createTodo(input: CreateTodoInput): Promise<Todo>`
Creates a new todo for the current user.

```typescript
const todo = await todoService.createTodo({
  title: 'Buy groceries',
  description: 'Milk, eggs, bread'
});
```

#### `getTodos(): Promise<Todo[]>`
Fetches all todos for the current user.

```typescript
const todos = await todoService.getTodos();
```

#### `subscribeTodos(onSuccess, onError): () => void`
Subscribes to real-time updates of user's todos.

```typescript
const unsubscribe = todoService.subscribeTodos(
  (todos) => console.log('Updated todos:', todos),
  (error) => console.error('Error:', error)
);

// Later, when done listening
unsubscribe();
```

#### `getTodoById(todoId: string): Promise<Todo>`
Fetches a single todo (with ownership verification).

```typescript
const todo = await todoService.getTodoById('todo-id-123');
```

#### `updateTodo(todoId: string, updates: Partial<CreateTodoInput> & { completed?: boolean }): Promise<Todo>`
Updates a todo (title, description, or completion status).

```typescript
const updated = await todoService.updateTodo('todo-id-123', {
  title: 'Updated title',
  completed: true
});
```

#### `toggleTodo(todoId: string): Promise<Todo>`
Toggles the completion status of a todo.

```typescript
const toggled = await todoService.toggleTodo('todo-id-123');
```

#### `deleteTodo(todoId: string): Promise<void>`
Deletes a todo.

```typescript
await todoService.deleteTodo('todo-id-123');
```

#### `deleteAllTodos(): Promise<void>`
Deletes all todos for the current user (bulk operation).

```typescript
await todoService.deleteAllTodos();
```

---

## 🎨 UI Components

### TodoListScreen
Main screen component that displays:
- User welcome header with logout option
- Todo statistics (total, completed, pending)
- Real-time todo list with status indicators
- Add/Edit todo modal dialog
- Floating action button to add new todos

### Features
- Checkbox toggle for completion status
- Edit button for each todo
- Delete button with confirmation
- Character counter for inputs
- Error message display
- Pull-to-refresh functionality
- Loading and empty states

---

## 🧪 Testing the App

### Test Scenario 1: Create and View Todos
1. Login with Google
2. Click the "+" button
3. Enter a todo title and description
4. Click "Create"
5. Verify the todo appears in the list

### Test Scenario 2: Update Todo
1. Click "Edit" on an existing todo
2. Modify the title or description
3. Click "Update"
4. Verify changes are reflected

### Test Scenario 3: Complete Todo
1. Click the checkbox next to a todo
2. Verify the todo is marked as completed (strikethrough text)
3. Click again to mark as incomplete

### Test Scenario 4: Delete Todo
1. Click "Delete" on a todo
2. Confirm the deletion in the alert
3. Verify the todo is removed from the list

### Test Scenario 5: Security Test
1. Login as User A and create a todo
2. Logout and login as User B
3. Verify User B cannot see User A's todos
4. (Advanced) Use Firestore console to verify data structure

---

## 🔍 Firestore Database Structure

### Collection: `users`
```json
{
  "userId": {
    "displayName": "John Doe",
    "email": "john@example.com",
    "createdAt": Timestamp,
    "updatedAt": Timestamp
  }
}
```

### Collection: `todos`
```json
{
  "todoId": {
    "title": "Buy groceries",
    "description": "Milk, eggs, bread",
    "completed": false,
    "userId": "firebase-uid",
    "createdAt": Timestamp,
    "updatedAt": Timestamp
  }
}
```

---

## 🚀 Performance Optimization

1. **Real-time Listener**: Uses `onSnapshot` for instant updates without polling
2. **Query Filtering**: Queries are filtered by `userId` at the database level
3. **Lazy Loading**: Todos are loaded on-demand, not preloaded
4. **Batch Operations**: Bulk delete uses Firestore batch writes
5. **Field Indexing**: Composite indexes are automatically created for queries

---

## ⚠️ Important Security Notes

1. **Never expose Firebase credentials** in your code - use environment variables
2. **Always validate user input** on both client and server side
3. **Keep security rules updated** whenever you modify the data structure
4. **Monitor Firestore usage** to prevent denial-of-service attacks
5. **Implement rate limiting** for production apps (optional)
6. **Use HTTPS** for all communications

---

## 🐛 Troubleshooting

### Issue: "User is not authenticated" error
**Solution**: Ensure user is logged in before accessing todos

### Issue: Todos not syncing in real-time
**Solution**: Check Firestore connection and verify security rules allow read access

### Issue: "Unauthorized: You do not own this todo"
**Solution**: This is a security feature - ensure you're not trying to access someone else's todo

### Issue: Google Sign-In not working
**Solution**: 
1. Verify web client ID is correct in `App.tsx`
2. Check Google Services is enabled in Android settings
3. Clear app cache and reinstall

---

## 📞 Support

For Firebase-related issues:
- [Firebase Documentation](https://firebase.google.com/docs)
- [Firebase Console](https://console.firebase.google.com/)
- [React Native Firebase](https://rnfirebase.io/)

---

## 📄 License

This project is provided as-is for educational purposes.

---

**Last Updated**: April 2026
**Version**: 1.0.0
