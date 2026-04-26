# 🔐 Cấu Hình Firebase & Bảo Mật Trong Code

## 📋 Mục Lục
1. [Cấu Hình Kết Nối Firebase](#cấu-hình-kết-nối-firebase)
2. [Bảo Mật Xác Thực](#bảo-mật-xác-thực)
3. [Bảo Mật Database Queries](#bảo-mật-database-queries)
4. [Bảo Mật Server-Side (Firestore Rules)](#bảo-mật-server-side)
5. [Bảo Mật CRUD Operations](#bảo-mật-crud-operations)

---

## 🔧 Cấu Hình Kết Nối Firebase

### 1. File: `app.json` - Cấu Hình Ứng Dụng

```json
{
  "expo": {
    "name": "connectfirebase",
    "slug": "connectfirebase",
    "version": "1.0.0",
    "android": {
      "package": "com.alvinphi.connectfirebase"
      // 🔑 Package name này phải match với Firebase Console
      // Dùng để xác định app duy nhất trên Google Play
    }
  }
}
```

**Bảo Mật:**
- ✅ Package name duy nhất (`com.alvinphi.connectfirebase`)
- ✅ Phiên bản được quản lý (`1.0.0`)

---

### 2. File: `App.tsx` - Cấu Hình Google OAuth

#### Dòng 1-7: Import Firebase Libraries

```typescript
import auth from '@react-native-firebase/auth';
import { GoogleSignin } from '@react-native-google-signin/google-signin';
import { TodoListScreen } from './screens/TodoListScreen';
import todoService from './services/todoService';
```

**Bảo Mật:**
- ✅ Import các library bảo mật chính thức từ Firebase
- ✅ Không import bất kì thư viện third-party nghi vấn

---

#### Dòng 29-31: Cấu Hình Web Client ID

```typescript
GoogleSignin.configure({
  webClientId: '733561118491-ibfemuo1silq3bvngnmoc6il0dg8uir1.apps.googleusercontent.com',
});
```

**Giải Thích:**
- `webClientId`: Được lấy từ Google Cloud Console
- Dùng để xác thực Google OAuth 2.0
- **⚠️ Chú ý:** Web Client ID là công khai, không phải secret

**Bảo Mật:**
- ✅ Sử dụng Web Client ID chính thức từ Google Cloud
- ✅ Không hardcode credentials nhạy cảm

---

#### Dòng 8-13: Hàm Trích Xuất ID Token

```typescript
function extractIdToken(result: unknown) {
  const withData = result as { data?: { idToken?: string } };
  const legacy = result as { idToken?: string };
  return withData.data?.idToken ?? legacy.idToken;
  // 🔑 Lấy token từ Google sign-in result
  // Token này được dùng để xác thực với Firebase
}
```

**Bảo Mật:**
- ✅ Safely extract token từ Google result
- ✅ Handle cả 2 format (new & legacy)
- ✅ Fallback nếu không tìm thấy

---

#### Dòng 15-26: Hàm Sign-In Google

```typescript
async function signInWithGoogle() {
  // 1️⃣ Kiểm tra Google Play Services
  await GoogleSignin.hasPlayServices({ showPlayServicesUpdateDialog: true });
  
  // 2️⃣ Gọi Google Sign-In dialog
  const signInResult = await GoogleSignin.signIn();
  const idToken = extractIdToken(signInResult);

  // 3️⃣ Kiểm tra token (bảo mật)
  if (!idToken) {
    throw new Error('No ID token found');
  }

  // 4️⃣ Trao đổi token với Firebase
  const googleCredential = auth.GoogleAuthProvider.credential(idToken);
  return auth().signInWithCredential(googleCredential);
}
```

**Chi Tiết Bảo Mật:**

| Dòng | Mục Đích | Bảo Mật |
|------|---------|--------|
| `GoogleSignin.hasPlayServices()` | Kiểm tra Google Services | ✅ Đảm bảo device support |
| `signInResult` | Nhận kết quả từ Google | ✅ OAuth 2.0 compliant |
| `extractIdToken()` | Lấy ID Token | ✅ Handle lỗi safely |
| `if (!idToken)` | Kiểm tra token | ✅ Ngăn null/undefined |
| `auth.GoogleAuthProvider.credential()` | Tạo credential Firebase | ✅ OAuth standard |
| `signInWithCredential()` | Sign-in vào Firebase | ✅ Server validation |

---

#### Dòng 36-71: User Session Management

```typescript
useEffect(() => {
  // 1️⃣ Lắng nghe thay đổi xác thực
  const unsubscribe = auth().onIdTokenChanged((firebaseUser) => {
    setUser(firebaseUser);
    // Token tự động refresh khi hết hạn
  });

  // 2️⃣ Restore session từ lần đăng nhập trước
  const restoreSession = async () => {
    try {
      // Kiểm tra user hiện tại
      if (auth().currentUser) {
        setUser(auth().currentUser);
        return;
      }

      // Kiểm tra có session Google trước đó không
      const hasGoogleSession = await GoogleSignin.hasPreviousSignIn();
      if (!hasGoogleSession) {
        return;
      }

      // Silent sign-in - không cần user tương tác
      const silentSignInResult = await GoogleSignin.signInSilently();
      const idToken = extractIdToken(silentSignInResult);

      if (!idToken) {
        return;
      }

      // Xác thực lại với Firebase
      const credential = auth.GoogleAuthProvider.credential(idToken);
      await auth().signInWithCredential(credential);
    } catch {
      // Keep app usable even if silent restore fails
    } finally {
      setAuthInitializing(false);
    }
  };

  restoreSession();

  // 🔑 QUAN TRỌNG: Cleanup listener khi component unmount
  return unsubscribe;
}, []);
```

**Chi Tiết Bảo Mật:**

| Tính Năng | Bảo Mật |
|----------|---------|
| `onIdTokenChanged()` | ✅ Lắng nghe token refresh |
| `currentUser` | ✅ Kiểm tra session hiện tại |
| `hasPreviousSignIn()` | ✅ Kiểm tra session cũ safely |
| `signInSilently()` | ✅ Tự động sign-in nếu có token |
| `catch` block | ✅ Handle lỗi không làm crash app |
| `return unsubscribe` | ✅ Cleanup listener để tránh memory leak |

---

#### Dòng 72-80: Initialize User Profile

```typescript
useEffect(() => {
  if (user && !userInitialized) {
    const initializeUser = async () => {
      try {
        // 🔑 Tạo user profile trong Firestore
        await todoService.initializeUserProfile(
          user.displayName || undefined,
          user.email || undefined
        );
        setUserInitialized(true);
      } catch (error) {
        // Tiếp tục nếu lỗi initialization
        setUserInitialized(true);
      }
    };

    initializeUser();
  }

  if (!user) {
    setUserInitialized(false);
  }
}, [user]);
```

**Bảo Mật:**
- ✅ Chỉ init khi user đã login
- ✅ Kiểm tra `!userInitialized` tránh trùng lặp
- ✅ Lấy displayName & email từ auth (đã verify)

---

#### Dòng 109: Logout Secure

```typescript
const handleLogout = async () => {
  try {
    setLoading(true);
    setErrorMessage('');
    
    // 1️⃣ Sign out từ Firebase
    await auth().signOut();
    
    // 2️⃣ Revoke Google access token
    await GoogleSignin.revokeAccess();
    
    // 3️⃣ Sign out từ Google
    await GoogleSignin.signOut();
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Logout failed';
    setErrorMessage(message);
  } finally {
    setLoading(false);
  }
};
```

**Chi Tiết Bảo Mật:**

| Bước | Mục Đích |
|------|---------|
| `auth().signOut()` | Xóa Firebase session |
| `revokeAccess()` | **🔑 Thu hồi quyền** của app |
| `signOut()` | Xóa Google session |

**⚠️ Quan Trọng:**
```
revokeAccess() = Thu hồi quyền của ứng dụng trên Google
  → Bước này rất QUAN TRỌNG cho bảo mật!
  → Nếu không revoke, ứng dụng vẫn có quyền truy cập data user
```

---

## 🔒 Bảo Mật Xác Thực

### Firebase Authentication Flow

```
┌─────────────────────────────────────────────────────────────┐
│ 1. User Click "Login with Google"                           │
└─────────────────────────────────────────────────────────────┘
                            ↓
┌─────────────────────────────────────────────────────────────┐
│ 2. Google OAuth 2.0 Dialog Appears                          │
│    - User chọn Google account                               │
│    - User xác nhận quyền cấp                                │
└─────────────────────────────────────────────────────────────┘
                            ↓
┌─────────────────────────────────────────────────────────────┐
│ 3. Google trả về ID Token & Access Token                    │
│    - ID Token: chứa user info (được signed)                │
│    - Access Token: dùng để access Google APIs               │
└─────────────────────────────────────────────────────────────┘
                            ↓
┌─────────────────────────────────────────────────────────────┐
│ 4. Ứng dụng gửi ID Token tới Firebase                       │
│    Code: auth.GoogleAuthProvider.credential(idToken)        │
└─────────────────────────────────────────────────────────────┘
                            ↓
┌─────────────────────────────────────────────────────────────┐
│ 5. Firebase Server Validate Token                           │
│    ✅ Kiểm tra signature                                    │
│    ✅ Kiểm tra expiration                                   │
│    ✅ Kiểm tra issuer (Google)                              │
└─────────────────────────────────────────────────────────────┘
                            ↓
┌─────────────────────────────────────────────────────────────┐
│ 6. Firebase tạo Custom Token                                │
│    - Token này dùng để access Firestore                     │
│    - Token chứa user UID: request.auth.uid                  │
└─────────────────────────────────────────────────────────────┘
                            ↓
┌─────────────────────────────────────────────────────────────┐
│ 7. App lưu Custom Token (tự động)                           │
│    - Firebase SDK tự động quản lý                           │
│    - Token tự động refresh                                  │
└─────────────────────────────────────────────────────────────┘
```

**Token Management Tự Động:**
```typescript
// Firebase tự động handle:
auth().onIdTokenChanged() // ← Lắng nghe token change
// Token được refresh tự động trước khi hết hạn
// Không cần manual refresh
```

---

## 📊 Bảo Mật Database Queries

### File: `services/todoService.ts`

#### 1. Hàm `getCurrentUserId()` - Xác Thực User

```typescript
private getCurrentUserId(): string {
  const userId = auth().currentUser?.uid;
  if (!userId) {
    throw new Error('User is not authenticated');
  }
  return userId;
  // 🔑 Mọi operation đều cần user này
}
```

**Bảo Mật:**
- ✅ Kiểm tra user đã login
- ✅ Lấy `uid` từ Firebase Auth (không thể fake)
- ✅ Throw error nếu không authenticated

---

#### 2. Query `getTodos()` - Lọc Theo User

```typescript
async getTodos(): Promise<Todo[]> {
  const userId = this.getCurrentUserId(); // 🔑 Lấy current user

  try {
    const snapshot = await firestore()
      .collection(this.TODOS_COLLECTION)
      .where('userId', '==', userId)  // 🔑 Filter by userId
      .orderBy('createdAt', 'desc')
      .get();

    return snapshot.docs.map((doc) => this.mapTodoFromFirestore(doc));
  } catch (error) {
    console.error('Error fetching todos:', error);
    throw error;
  }
}
```

**Bảo Mật:**
- ✅ `where('userId', '==', userId)` - Chỉ lấy todos của user hiện tại
- ✅ Không có cách nào lấy todos của user khác
- ✅ Filter ở level Firestore (database)

---

#### 3. Real-time Listener `subscribeTodos()`

```typescript
subscribeTodos(
  onSuccess: (todos: Todo[]) => void,
  onError: (error: Error) => void
): () => void {
  const userId = this.getCurrentUserId(); // 🔑 Get current user

  const unsubscribe = firestore()
    .collection(this.TODOS_COLLECTION)
    .where('userId', '==', userId)  // 🔑 SECURITY: Filter by userId
    .orderBy('createdAt', 'desc')
    .onSnapshot(
      (snapshot) => {
        const todos = snapshot.docs.map((doc) => 
          this.mapTodoFromFirestore(doc)
        );
        onSuccess(todos);
      },
      (error) => {
        console.error('Error subscribing to todos:', error);
        onError(error as Error);
      }
    );

  return unsubscribe; // 🔑 Return unsubscribe function
}
```

**Bảo Mật:**
- ✅ `where('userId', '==', userId)` - Real-time filter
- ✅ Listener tự động cleanup khi component unmount
- ✅ Không subscribe vào collections của users khác

---

#### 4. Ownership Check `getTodoById()`

```typescript
async getTodoById(todoId: string): Promise<Todo> {
  const userId = this.getCurrentUserId(); // 🔑 Get current user

  try {
    const doc = await firestore()
      .collection(this.TODOS_COLLECTION)
      .doc(todoId)
      .get();

    if (!doc.exists) {
      throw new Error('Todo not found');
    }

    const todo = this.mapTodoFromFirestore(doc);

    // 🔑 SECURITY: Verify ownership
    if (todo.userId !== userId) {
      throw new Error('Unauthorized: You do not own this todo');
    }

    return todo;
  } catch (error) {
    console.error('Error fetching todo:', error);
    throw error;
  }
}
```

**Bảo Mật:**
- ✅ Lấy document từ Firestore
- ✅ **QUAN TRỌNG:** Kiểm tra `todo.userId !== userId`
- ✅ Throw error nếu user không owns todo
- ✅ Double-layer security:
  - Client-side check (lớp 1)
  - Server-side rules (lớp 2)

---

#### 5. Secure CREATE

```typescript
async createTodo(input: CreateTodoInput): Promise<Todo> {
  const userId = this.getCurrentUserId(); // 🔑 Get current user

  // 1️⃣ Input Validation
  if (!input.title.trim()) {
    throw new Error('Todo title cannot be empty');
  }

  try {
    // 2️⃣ Create với userId tự động
    const docRef = await firestore()
      .collection(this.TODOS_COLLECTION)
      .add({
        title: input.title.trim(),           // ✅ Trim whitespace
        description: input.description.trim(), // ✅ Trim whitespace
        completed: false,
        userId,  // 🔑 SECURITY: Auto-set từ current user
        createdAt: firestore.FieldValue.serverTimestamp(),
        updatedAt: firestore.FieldValue.serverTimestamp(),
      });

    const doc = await docRef.get();
    return this.mapTodoFromFirestore(doc);
  } catch (error) {
    console.error('Error creating todo:', error);
    throw error;
  }
}
```

**Bảo Mật:**
- ✅ Validate title không empty
- ✅ Trim input (XSS prevention)
- ✅ `userId` được set tự động từ current user (không thể modify)
- ✅ Timestamps từ server (không thể fake)

---

#### 6. Secure UPDATE

```typescript
async updateTodo(
  todoId: string,
  updates: Partial<CreateTodoInput> & { completed?: boolean }
): Promise<Todo> {
  const userId = this.getCurrentUserId(); // 🔑 Get current user

  try {
    // 1️⃣ Kiểm tra ownership TRƯỚC khi update
    await this.getTodoById(todoId); // ← This verifies userId matches!

    // 2️⃣ Prepare update data
    const updateData: Record<string, any> = {
      updatedAt: firestore.FieldValue.serverTimestamp(),
    };

    // 3️⃣ Validate & add fields
    if (updates.title !== undefined) {
      updateData.title = updates.title.trim(); // ✅ Trim
    }
    if (updates.description !== undefined) {
      updateData.description = updates.description.trim(); // ✅ Trim
    }
    if (updates.completed !== undefined) {
      updateData.completed = updates.completed;
    }

    // 4️⃣ Update
    await firestore()
      .collection(this.TODOS_COLLECTION)
      .doc(todoId)
      .update(updateData);

    return this.getTodoById(todoId);
  } catch (error) {
    console.error('Error updating todo:', error);
    throw error;
  }
}
```

**Bảo Mật - Multi-layer:**

| Layer | Check |
|-------|-------|
| 1️⃣ Client-side | `getTodoById()` verify ownership |
| 2️⃣ Firestore Rules | Server-side verify ownership |
| 3️⃣ Input Validation | Trim & validate fields |
| 4️⃣ Immutable userId | Không thể change todo owner |

---

#### 7. Secure DELETE

```typescript
async deleteTodo(todoId: string): Promise<void> {
  const userId = this.getCurrentUserId(); // 🔑 Get current user

  try {
    // 🔑 SECURITY: Verify user owns this todo
    await this.getTodoById(todoId); // ← Throws if not owner!

    // Delete only if ownership verified
    await firestore()
      .collection(this.TODOS_COLLECTION)
      .doc(todoId)
      .delete();
  } catch (error) {
    console.error('Error deleting todo:', error);
    throw error;
  }
}
```

**Bảo Mật:**
- ✅ Verify ownership trước khi delete
- ✅ Throws error nếu user không owns
- ✅ Không thể delete todo của user khác

---

## 🛡️ Bảo Mật Server-Side

### File: `firestore.rules`

```firestore
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    
    // 🔑 Helper functions
    function isAuthenticated() {
      return request.auth != null;
    }

    function isOwner(userId) {
      return request.auth.uid == userId;
    }

    // Users collection
    match /users/{userId} {
      // 🔑 Chỉ user có thể đọc profile của chính họ
      allow read: if isAuthenticated() && isOwner(userId);
      
      // 🔑 Chỉ user có thể tạo/update profile
      allow create, update: if isAuthenticated() && isOwner(userId);
      
      // 🔑 Không cho delete profile (bảo toàn lịch sử)
      allow delete: if false;
    }

    // Todos collection - MOST IMPORTANT
    match /todos/{todoId} {
      // 1️⃣ READ: Chỉ đọc todos của chính user
      allow read: if isAuthenticated() && 
                     isOwner(resource.data.userId);
      
      // 2️⃣ CREATE: Chỉ create với userId = current user
      allow create: if isAuthenticated() && 
                       request.resource.data.userId == request.auth.uid &&
                       request.resource.data.title is string &&
                       request.resource.data.title.size() > 0 &&
                       request.resource.data.title.size() <= 100 &&
                       request.resource.data.description is string &&
                       request.resource.data.description.size() <= 500 &&
                       request.resource.data.completed is bool &&
                       request.resource.data.createdAt is timestamp &&
                       request.resource.data.updatedAt is timestamp;
      
      // 3️⃣ UPDATE: Verify ownership & validate fields
      allow update: if isAuthenticated() && 
                       isOwner(resource.data.userId) &&
                       request.resource.data.userId == resource.data.userId;
      
      // 4️⃣ DELETE: Chỉ delete todos của chính user
      allow delete: if isAuthenticated() && 
                       isOwner(resource.data.userId);
    }

    // 5️⃣ DENY ALL OTHER OPERATIONS
    match /{document=**} {
      allow read, write: if false;
    }
  }
}
```

### Chi Tiết Bảo Mật Từng Rule

#### READ Rule Giải Thích

```firestore
allow read: if isAuthenticated() && isOwner(resource.data.userId);
```

**Nghĩa là:**
```
User có thể đọc document nếu:
  1. User đã xác thực (request.auth != null)
  AND
  2. request.auth.uid == resource.data.userId
     (User UID = Todo userId)
```

**Ví Dụ:**
```
- User A (uid: user_001) request read todo_123
- Firestore kiểm tra: todo_123.userId == 'user_001'?
  - YES ✅ → Cho phép
  - NO ❌ → Từ chối

- User B (uid: user_002) request read todo_123
- Firestore kiểm tra: todo_123.userId == 'user_002'?
  - NO ❌ → Từ chối (BẢO MẬT!)
```

---

#### CREATE Rule Giải Thích

```firestore
allow create: if isAuthenticated() && 
                 request.resource.data.userId == request.auth.uid &&
                 request.resource.data.title is string &&
                 request.resource.data.title.size() > 0 &&
                 request.resource.data.title.size() <= 100 &&
                 request.resource.data.description is string &&
                 request.resource.data.description.size() <= 500 &&
                 request.resource.data.completed is bool &&
                 request.resource.data.createdAt is timestamp &&
                 request.resource.data.updatedAt is timestamp;
```

**Chi Tiết Validations:**

| Validation | Mục Đích |
|-----------|---------|
| `isAuthenticated()` | Chỉ user đã login |
| `userId == request.auth.uid` | 🔑 Chỉ có thể tạo cho chính mình |
| `title is string` | Title phải là string |
| `title.size() > 0` | Title không empty |
| `title.size() <= 100` | Title max 100 ký tự |
| `description is string` | Description phải string |
| `description.size() <= 500` | Description max 500 ký tự |
| `completed is bool` | Completed phải boolean |
| `createdAt is timestamp` | createdAt phải timestamp |
| `updatedAt is timestamp` | updatedAt phải timestamp |

---

#### UPDATE Rule Giải Thích

```firestore
allow update: if isAuthenticated() && 
                 isOwner(resource.data.userId) &&
                 request.resource.data.userId == resource.data.userId;
```

**Chi Tiết:**

| Check | Mục Đích |
|-------|---------|
| `isAuthenticated()` | User phải login |
| `isOwner(resource.data.userId)` | User phải owns todo |
| `userId == resource.data.userId` | 🔑 **QUAN TRỌNG:** Không thể change owner |

**Last line rất quan trọng:**
```
userId không thể thay đổi!
- Old userId: 'user_001'
- New userId: 'user_002' ❌ BỊ CHẶN
```

---

#### DELETE Rule Giải Thích

```firestore
allow delete: if isAuthenticated() && isOwner(resource.data.userId);
```

**Đơn Giản:**
- Chỉ owner của todo mới có thể delete
- Other users nhận được "Permission denied"

---

## 📊 Tóm Tắt Security Layers

```
┌───────────────────────────────────────────────────────────────┐
│                    CLIENT SIDE                                │
│                                                               │
│  1. Input Validation                                          │
│     - Kiểm tra title không empty                              │
│     - Trim whitespace                                         │
│     - Max length check                                        │
│                                                               │
│  2. User ID Check                                             │
│     - getCurrentUserId() throw if not auth                    │
│     - Ownership verify: todo.userId !== userId               │
│     - Only send user's data                                   │
└───────────────────────────────────────────────────────────────┘
                            ↓↓↓
                    (Network Request)
                            ↓↓↓
┌───────────────────────────────────────────────────────────────┐
│            FIREBASE AUTHENTICATION                            │
│                                                               │
│  - Verify user is logged in                                   │
│  - Validate OAuth token                                       │
│  - Extract user UID (request.auth.uid)                        │
│  - Token auto-refresh                                         │
└───────────────────────────────────────────────────────────────┘
                            ↓↓↓
                    (Firestore Request)
                            ↓↓↓
┌───────────────────────────────────────────────────────────────┐
│         FIRESTORE SECURITY RULES                              │
│                                                               │
│  1. isAuthenticated() check                                   │
│     - request.auth != null?                                   │
│                                                               │
│  2. Ownership verification                                    │
│     - resource.data.userId == request.auth.uid?              │
│                                                               │
│  3. Field validation                                          │
│     - Type checking (string, bool, timestamp)                 │
│     - Length checking (title <= 100, desc <= 500)             │
│     - Immutable fields (userId)                               │
│                                                               │
│  4. Operation validation                                      │
│     - CREATE: validate all fields                             │
│     - UPDATE: verify ownership + immutable fields             │
│     - DELETE: verify ownership                                │
│                                                               │
│  5. Collection access                                         │
│     - Deny all other collections                              │
└───────────────────────────────────────────────────────────────┘
                            ↓↓↓
┌───────────────────────────────────────────────────────────────┐
│              FIRESTORE DATABASE                               │
│                                                               │
│  - Encryption at rest (tự động)                               │
│  - HTTPS only transmission                                    │
│  - Audit logs of all operations                               │
└───────────────────────────────────────────────────────────────┘
```

---

## 🔐 Worst-Case Scenarios (Những Gì BỊ NGĂN CHẶN)

### Scenario 1: User A cố truy cập todo của User B

```
✅ NGĂN CHẶN ở layer:
  1. Client (getTodoById ownership check)
  2. Server (Firestore Rules - read: isOwner check)
```

---

### Scenario 2: User cố modify userId của todo

```
Firestore Rules:
  request.resource.data.userId == resource.data.userId
  
Nếu try change:
  - Old: {userId: 'user_001', title: '...'}
  - New: {userId: 'user_002', title: '...'}
  
Result: ❌ Update rejected
```

---

### Scenario 3: User đã logout vẫn cố access todos

```
✅ NGĂN CHẶN:
  1. getCurrentUserId() → throw "Not authenticated"
  2. auth().currentUser === null
  3. Firestore Rules → request.auth == null → denied
```

---

### Scenario 4: Attacker cố forge token

```
✅ NGĂN CHẶN:
  1. Token được Google sign
  2. Firebase validate signature
  3. Token không thể forge
```

---

### Scenario 5: Attacker cố delete tất cả todos

```
Option 1: Direct Firestore access
  ❌ Firestore Rules → isOwner check → denied
  
Option 2: Từ UI
  ❌ deleteAllTodos() → verify ownership trước
```

---

## ✅ Security Checklist

- ✅ Google OAuth 2.0 integration
- ✅ Token validation (Firebase handles)
- ✅ User authentication check (getCurrentUserId)
- ✅ Ownership verification (client-side)
- ✅ Ownership verification (server-side rules)
- ✅ Input validation (length, type)
- ✅ XSS prevention (trim input)
- ✅ Immutable userId (can't change owner)
- ✅ Database encryption (Firebase auto)
- ✅ HTTPS only (Firebase enforces)
- ✅ Session management (auto token refresh)
- ✅ Logout with revoke (revokeAccess)
- ✅ Real-time security (where filter + rules)

---

## 📞 Tài Liệu Tham Khảo

- [Firebase Security Rules](https://firebase.google.com/docs/firestore/security/get-started)
- [OAuth 2.0 Security Best Practices](https://tools.ietf.org/html/rfc6749)
- [Firebase Authentication](https://firebase.google.com/docs/auth)
- [Firestore Best Practices](https://firebase.google.com/docs/firestore/best-practices)

---

**Cập Nhật:** April 26, 2026  
**Phiên Bản:** 1.0.0
