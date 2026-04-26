import {
  createWriteBatch,
  getFirebaseAuth,
  getFirebaseStore,
  getIncrement,
  getServerTimestamp,
} from '../src/firebase/firebase';

export interface Todo {
  id: string;
  title: string;
  description: string;
  completed: boolean;
  createdAt: number;
  updatedAt: number;
  userId: string;
}

export interface CreateTodoInput {
  title: string;
  description: string;
}

class TodoService {
  private readonly TODOS_COLLECTION = 'todos';
  private readonly USERS_COLLECTION = 'users';

  /**
   * Get current user ID with security check
   */
  private getCurrentUserId(): string {
    const userId = getFirebaseAuth().currentUser?.uid;
    if (!userId) {
      throw new Error('User is not authenticated');
    }
    return userId;
  }

  /**
   * Track user login - called when user clicks login button
   * - First login: Create user profile with countLogin = 1
   * - Subsequent logins: Update lastLogin and increment countLogin
   */
  async trackUserLogin(displayName?: string, email?: string, photoURL?: string): Promise<void> {
    try {
      const userId = this.getCurrentUserId();
      console.log('🔐 trackUserLogin - userId:', userId);

      // Validate userId format
      if (!userId || typeof userId !== 'string' || userId.length === 0) {
        throw new Error(`Invalid userId format: ${userId}`);
      }
      console.log('✓ userId validated');

      const store = getFirebaseStore();
      const userDocRef = store.collection(this.USERS_COLLECTION).doc(userId);
      console.log('✓ Document reference created');

      const timestamp = getServerTimestamp();
      
      // 🔥 SIMPLIFIED APPROACH: Try set() first for new user
      // If it fails with "not-found" on read, use update() as fallback
      
      const newUserData = {
        displayName: displayName || 'User',
        email: email || '',
        photoURL: photoURL || '',
        countLogin: 1,
        lastLogin: timestamp,
        createdAt: timestamp,
        updatedAt: timestamp,
      };
      console.log('💾 First attempt - Creating new user profile...');
      
      try {
        // Try to set new user document
        await userDocRef.set(newUserData);
        console.log('✅ New user profile created:', userId);
        return;
      } catch (setError) {
        console.log('⚠️  Set failed (expected for returning user):', (setError as any)?.message);
      }

      // If set() failed, try to update (returning user case)
      console.log('🔄 Attempting to update returning user...');
      const updateData = {
        countLogin: getIncrement(1),
        lastLogin: timestamp,
        updatedAt: timestamp,
      };
      console.log('💾 Update data:', JSON.stringify(updateData, null, 2));
      
      await userDocRef.update(updateData);
      console.log('✅ User login tracked - countLogin incremented');

    } catch (error) {
      console.error('❌ Error tracking user login:', error);
      throw error;
    }
  }

  /**
   * Initialize user profile in Firestore (legacy - for compatibility)
   * Now calls trackUserLogin instead
   */
  async initializeUserProfile(displayName?: string, email?: string, photoURL?: string): Promise<void> {
    return this.trackUserLogin(displayName, email, photoURL);
  }

  /**
   * Get user login statistics
   */
  async getUserLoginStats(userId?: string): Promise<{
    displayName: string;
    email: string;
    photoURL: string;
    countLogin: number;
    lastLogin: number;
    createdAt: number;
  } | null> {
    const targetUserId = userId || this.getCurrentUserId();

    try {
      const store = getFirebaseStore();
      const userDoc = await store
        .collection(this.USERS_COLLECTION)
        .doc(targetUserId)
        .get();

      if (!userDoc.exists) {
        return null;
      }

      const data = userDoc.data();
      return {
        displayName: data?.displayName || 'User',
        email: data?.email || '',
        photoURL: data?.photoURL || '',
        countLogin: data?.countLogin || 0,
        lastLogin: data?.lastLogin?.toMillis() || Date.now(),
        createdAt: data?.createdAt?.toMillis() || Date.now(),
      };
    } catch (error) {
      console.error('Error getting user login stats:', error);
      throw error;
    }
  }

  /**
   * Get all users login stats (admin only - verify in rules)
   */
  async getAllUsersStats(): Promise<Array<{
    userId: string;
    displayName: string;
    email: string;
    countLogin: number;
    lastLogin: number;
    createdAt: number;
  }>> {
    try {
      const store = getFirebaseStore();
      const snapshot = await store
        .collection(this.USERS_COLLECTION)
        .orderBy('lastLogin', 'desc')
        .get();

      return snapshot.docs.map((doc: { id: string; data: () => Record<string, any> | undefined }) => {
        const data = doc.data();
        return {
          userId: doc.id,
          displayName: data?.displayName || 'User',
          email: data?.email || '',
          countLogin: data?.countLogin || 0,
          lastLogin: data?.lastLogin?.toMillis() || Date.now(),
          createdAt: data?.createdAt?.toMillis() || Date.now(),
        };
      });
    } catch (error) {
      console.error('Error getting all users stats:', error);
      throw error;
    }
  }

  /**
   * Create a new todo for current user (CREATE)
   */
  async createTodo(input: CreateTodoInput): Promise<Todo> {
    const userId = this.getCurrentUserId();

    if (!input.title.trim()) {
      throw new Error('Todo title cannot be empty');
    }

    try {
      const store = getFirebaseStore();
      const docRef = await store
        .collection(this.TODOS_COLLECTION)
        .add({
          title: input.title.trim(),
          description: input.description.trim(),
          completed: false,
          userId, // Security: Store user ID for filtering
          createdAt: getServerTimestamp(),
          updatedAt: getServerTimestamp(),
        });

      const doc = await docRef.get();
      return this.mapTodoFromFirestore(doc);
    } catch (error) {
      console.error('Error creating todo:', error);
      throw error;
    }
  }

  /**
   * Get all todos for current user (READ)
   */
  async getTodos(): Promise<Todo[]> {
    const userId = this.getCurrentUserId();

    try {
      const store = getFirebaseStore();
      const snapshot = await store
        .collection(this.TODOS_COLLECTION)
        .where('userId', '==', userId) // Security: Only fetch user's todos
        .orderBy('createdAt', 'desc')
        .get();

      return snapshot.docs.map((doc: { id: string; data: () => Record<string, any> | undefined }) =>
        this.mapTodoFromFirestore(doc)
      );
    } catch (error) {
      console.error('Error fetching todos:', error);
      throw error;
    }
  }

  /**
   * Subscribe to real-time todos for current user
   */
  subscribeTodos(
    onSuccess: (todos: Todo[]) => void,
    onError: (error: Error) => void
  ): () => void {
    const userId = this.getCurrentUserId();

    const store = getFirebaseStore();
    const unsubscribe = store
      .collection(this.TODOS_COLLECTION)
      .where('userId', '==', userId) // Security: Only listen to user's todos
      .orderBy('createdAt', 'desc')
      .onSnapshot(
        (snapshot: { docs: Array<{ id: string; data: () => Record<string, any> | undefined }> }) => {
          const todos = snapshot.docs.map((doc: { id: string; data: () => Record<string, any> | undefined }) =>
            this.mapTodoFromFirestore(doc)
          );
          onSuccess(todos);
        },
        (error: unknown) => {
          console.error('Error subscribing to todos:', error);
          onError(error as Error);
        }
      );

    return unsubscribe;
  }

  /**
   * Get a single todo by ID with security check
   */
  async getTodoById(todoId: string): Promise<Todo> {
    const userId = this.getCurrentUserId();

    try {
      const store = getFirebaseStore();
      const doc = await store.collection(this.TODOS_COLLECTION).doc(todoId).get();

      if (!doc.exists) {
        throw new Error('Todo not found');
      }

      const todo = this.mapTodoFromFirestore(doc);

      // Security: Ensure user owns this todo
      if (todo.userId !== userId) {
        throw new Error('Unauthorized: You do not own this todo');
      }

      return todo;
    } catch (error) {
      console.error('Error fetching todo:', error);
      throw error;
    }
  }

  /**
   * Update a todo with security check (UPDATE)
   */
  async updateTodo(
    todoId: string,
    updates: Partial<CreateTodoInput> & { completed?: boolean }
  ): Promise<Todo> {
    this.getCurrentUserId();

    try {
      // Security: Verify user owns this todo
      await this.getTodoById(todoId); // This also does ownership check

      const updateData: Record<string, any> = {
        updatedAt: getServerTimestamp(),
      };

      if (updates.title !== undefined) {
        updateData.title = updates.title.trim();
      }
      if (updates.description !== undefined) {
        updateData.description = updates.description.trim();
      }
      if (updates.completed !== undefined) {
        updateData.completed = updates.completed;
      }

      const store = getFirebaseStore();
      await store
        .collection(this.TODOS_COLLECTION)
        .doc(todoId)
        .update(updateData);

      return this.getTodoById(todoId);
    } catch (error) {
      console.error('Error updating todo:', error);
      throw error;
    }
  }

  /**
   * Toggle todo completion status
   */
  async toggleTodo(todoId: string): Promise<Todo> {
    const todo = await this.getTodoById(todoId);
    return this.updateTodo(todoId, { completed: !todo.completed });
  }

  /**
   * Delete a todo with security check (DELETE)
   */
  async deleteTodo(todoId: string): Promise<void> {
    this.getCurrentUserId();

    try {
      // Security: Verify user owns this todo
      await this.getTodoById(todoId); // This also does ownership check

      const store = getFirebaseStore();
      await store.collection(this.TODOS_COLLECTION).doc(todoId).delete();
    } catch (error) {
      console.error('Error deleting todo:', error);
      throw error;
    }
  }

  /**
   * Delete all todos for current user (bulk delete)
   */
  async deleteAllTodos(): Promise<void> {
    this.getCurrentUserId();

    try {
      const todos = await this.getTodos();

      // Delete in batch
      const store = getFirebaseStore();
      const batch = createWriteBatch();
      todos.forEach((todo) => {
        batch.delete(store.collection(this.TODOS_COLLECTION).doc(todo.id));
      });

      await batch.commit();
    } catch (error) {
      console.error('Error deleting all todos:', error);
      throw error;
    }
  }

  /**
   * Helper function to map Firestore document to Todo object
   */
  private mapTodoFromFirestore(doc: { id: string; data: () => Record<string, any> | undefined }): Todo {
    const data = doc.data();
    return {
      id: doc.id,
      title: data?.title || '',
      description: data?.description || '',
      completed: data?.completed || false,
      createdAt: data?.createdAt?.toMillis() || Date.now(),
      updatedAt: data?.updatedAt?.toMillis() || Date.now(),
      userId: data?.userId || '',
    };
  }
}

export default new TodoService();
