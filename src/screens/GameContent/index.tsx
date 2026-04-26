import React, { useContext, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Modal,
  SafeAreaView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { AppContext } from '../../context/AppContext';
import SlideBar from '../../components/SlideBar/SlideBar';
import todoService, { Todo } from '../../../services/todoService';

export default function GameContentScreen() {
  const { theme, user, isAuthenticated, authError, clearAuthError } = useContext(AppContext);
  const [todos, setTodos] = useState<Todo[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [sidebarVisible, setSidebarVisible] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingTodo, setEditingTodo] = useState<Todo | null>(null);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [error, setError] = useState('');

  const styles = useMemo(
    () =>
      StyleSheet.create({
        root: {
          flex: 1,
          backgroundColor: theme.background,
        },
        safe: {
          flex: 1,
          paddingHorizontal: 18,
          paddingTop: 10,
        },
        header: {
          backgroundColor: theme.panel,
          borderWidth: 1,
          borderColor: theme.border,
          borderRadius: 18,
          padding: 14,
          marginBottom: 14,
        },
        headerRow: {
          flexDirection: 'row',
          justifyContent: 'space-between',
          alignItems: 'center',
        },
        headerTitle: {
          color: theme.text,
          fontSize: 22,
          fontWeight: '800',
        },
        headerSub: {
          color: theme.textMuted,
          marginTop: 8,
          fontSize: 13,
        },
        menuBtn: {
          width: 40,
          height: 40,
          borderRadius: 20,
          backgroundColor: theme.surface,
          borderWidth: 1,
          borderColor: theme.border,
          alignItems: 'center',
          justifyContent: 'center',
        },
        menuText: {
          color: theme.text,
          fontSize: 19,
          fontWeight: '700',
        },
        statsRow: {
          flexDirection: 'row',
          justifyContent: 'space-between',
          marginBottom: 12,
          gap: 10,
        },
        statBox: {
          flex: 1,
          backgroundColor: theme.panel,
          borderWidth: 1,
          borderColor: theme.border,
          borderRadius: 14,
          paddingVertical: 12,
          paddingHorizontal: 10,
          alignItems: 'center',
        },
        statLabel: {
          color: theme.textMuted,
          fontSize: 12,
        },
        statValue: {
          color: theme.text,
          fontSize: 18,
          fontWeight: '800',
          marginTop: 4,
        },
        card: {
          backgroundColor: theme.panel,
          borderWidth: 1,
          borderColor: theme.border,
          borderRadius: 14,
          padding: 12,
          marginBottom: 10,
          flexDirection: 'row',
          alignItems: 'center',
        },
        checkbox: {
          width: 24,
          height: 24,
          borderRadius: 12,
          borderWidth: 2,
          borderColor: theme.secondary,
          alignItems: 'center',
          justifyContent: 'center',
          marginRight: 10,
        },
        checkboxChecked: {
          backgroundColor: theme.primary,
          borderColor: theme.primary,
        },
        checkText: {
          color: '#FFFFFF',
          fontWeight: '800',
          fontSize: 13,
        },
        todoBody: {
          flex: 1,
        },
        todoTitle: {
          color: theme.text,
          fontSize: 16,
          fontWeight: '700',
        },
        todoTitleDone: {
          textDecorationLine: 'line-through',
          color: theme.textMuted,
        },
        todoDesc: {
          marginTop: 5,
          color: theme.textMuted,
          fontSize: 13,
        },
        actionCol: {
          gap: 6,
          marginLeft: 8,
        },
        editBtn: {
          backgroundColor: theme.surface,
          borderColor: theme.border,
          borderWidth: 1,
          borderRadius: 10,
          paddingHorizontal: 10,
          paddingVertical: 6,
        },
        deleteBtn: {
          backgroundColor: theme.danger,
          borderRadius: 10,
          paddingHorizontal: 10,
          paddingVertical: 6,
        },
        btnText: {
          color: theme.text,
          fontSize: 12,
          fontWeight: '700',
        },
        deleteText: {
          color: '#FFFFFF',
          fontSize: 12,
          fontWeight: '700',
        },
        center: {
          flex: 1,
          justifyContent: 'center',
          alignItems: 'center',
        },
        helper: {
          marginTop: 10,
          color: theme.textMuted,
          textAlign: 'center',
        },
        authBtn: {
          marginTop: 14,
          backgroundColor: theme.primary,
          borderRadius: 999,
          paddingHorizontal: 16,
          paddingVertical: 10,
        },
        authBtnText: {
          color: '#FFFFFF',
          fontWeight: '700',
        },
        fab: {
          position: 'absolute',
          right: 20,
          bottom: 26,
          width: 56,
          height: 56,
          borderRadius: 28,
          backgroundColor: theme.primary,
          alignItems: 'center',
          justifyContent: 'center',
          shadowColor: '#000',
          shadowOpacity: 0.2,
          shadowOffset: { width: 0, height: 8 },
          shadowRadius: 10,
          elevation: 6,
        },
        fabText: {
          fontSize: 30,
          marginTop: -2,
          color: '#FFFFFF',
          fontWeight: '600',
        },
        errorText: {
          marginBottom: 10,
          color: theme.danger,
          backgroundColor: theme.panel,
          borderColor: theme.border,
          borderWidth: 1,
          borderRadius: 12,
          padding: 10,
        },
        modalOverlay: {
          flex: 1,
          backgroundColor: theme.overlay,
          justifyContent: 'center',
          paddingHorizontal: 18,
        },
        modalCard: {
          backgroundColor: theme.panel,
          borderWidth: 1,
          borderColor: theme.border,
          borderRadius: 16,
          padding: 14,
        },
        modalTitle: {
          color: theme.text,
          fontSize: 18,
          fontWeight: '800',
          marginBottom: 12,
        },
        input: {
          borderWidth: 1,
          borderColor: theme.border,
          borderRadius: 12,
          paddingHorizontal: 12,
          paddingVertical: 10,
          color: theme.text,
          marginBottom: 10,
        },
        textArea: {
          minHeight: 92,
          textAlignVertical: 'top',
        },
        modalRow: {
          marginTop: 4,
          flexDirection: 'row',
          justifyContent: 'flex-end',
          gap: 10,
        },
        cancelBtn: {
          borderWidth: 1,
          borderColor: theme.border,
          borderRadius: 10,
          paddingHorizontal: 14,
          paddingVertical: 8,
        },
        submitBtn: {
          backgroundColor: theme.primary,
          borderRadius: 10,
          paddingHorizontal: 14,
          paddingVertical: 8,
        },
      }),
    [theme]
  );

  useEffect(() => {
    if (!isAuthenticated) {
      setTodos([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    const unsubscribe = todoService.subscribeTodos(
      (list) => {
        setTodos(list);
        setLoading(false);
        setRefreshing(false);
      },
      (subscribeError) => {
        setError(subscribeError.message);
        setLoading(false);
        setRefreshing(false);
      }
    );

    return unsubscribe;
  }, [isAuthenticated]);

  const refreshTodos = async () => {
    if (!isAuthenticated) {
      return;
    }

    try {
      setRefreshing(true);
      const freshTodos = await todoService.getTodos();
      setTodos(freshTodos);
    } catch (refreshError) {
      const message = refreshError instanceof Error ? refreshError.message : 'Refresh failed';
      setError(message);
    } finally {
      setRefreshing(false);
    }
  };

  const openCreateModal = () => {
    setEditingTodo(null);
    setTitle('');
    setDescription('');
    setError('');
    setModalVisible(true);
  };

  const openEditModal = (todo: Todo) => {
    setEditingTodo(todo);
    setTitle(todo.title);
    setDescription(todo.description);
    setError('');
    setModalVisible(true);
  };

  const saveTodo = async () => {
    if (!title.trim()) {
      Alert.alert('Validation', 'Vui long nhap tieu de cong viec.');
      return;
    }

    try {
      setError('');
      if (editingTodo) {
        await todoService.updateTodo(editingTodo.id, { title, description });
      } else {
        await todoService.createTodo({ title, description });
      }
      setModalVisible(false);
      setTitle('');
      setDescription('');
      setEditingTodo(null);
    } catch (saveError) {
      const message = saveError instanceof Error ? saveError.message : 'Save failed';
      setError(message);
      Alert.alert('Error', message);
    }
  };

  const toggleTodo = async (todoId: string) => {
    try {
      setError('');
      await todoService.toggleTodo(todoId);
    } catch (toggleError) {
      const message = toggleError instanceof Error ? toggleError.message : 'Toggle failed';
      setError(message);
      Alert.alert('Error', message);
    }
  };

  const removeTodo = (todoId: string, todoTitle: string) => {
    Alert.alert('Delete', `Delete "${todoTitle}"?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            await todoService.deleteTodo(todoId);
          } catch (deleteError) {
            const message = deleteError instanceof Error ? deleteError.message : 'Delete failed';
            setError(message);
            Alert.alert('Error', message);
          }
        },
      },
    ]);
  };

  if (!isAuthenticated) {
    return (
      <View style={styles.root}>
        <SafeAreaView style={styles.safe}>
          <View style={styles.header}>
            <View style={styles.headerRow}>
              <Text style={styles.headerTitle}>Todo App</Text>
              <TouchableOpacity style={styles.menuBtn} onPress={() => setSidebarVisible(true)}>
                <Text style={styles.menuText}>=</Text>
              </TouchableOpacity>
            </View>
            <Text style={styles.headerSub}>Ban can dang nhap de su dung todo theo tung tai khoan.</Text>
          </View>
          <View style={styles.center}>
            <Text style={styles.helper}>Chua dang nhap. Mo slide bar de dang nhap bang Google.</Text>
            {!!authError && <Text style={styles.errorText}>{authError}</Text>}
            <TouchableOpacity style={styles.authBtn} onPress={() => setSidebarVisible(true)}>
              <Text style={styles.authBtnText}>Mo Slide Bar</Text>
            </TouchableOpacity>
          </View>
        </SafeAreaView>
        <SlideBar isVisible={sidebarVisible} onClose={() => setSidebarVisible(false)} />
      </View>
    );
  }

  if (loading) {
    return (
      <View style={styles.root}>
        <SafeAreaView style={styles.safe}>
          <View style={styles.center}>
            <ActivityIndicator size="large" color={theme.primary} />
            <Text style={styles.helper}>Dang tai danh sach cong viec...</Text>
          </View>
        </SafeAreaView>
      </View>
    );
  }

  return (
    <View style={styles.root}>
      <SafeAreaView style={styles.safe}>
        <View style={styles.header}>
          <View style={styles.headerRow}>
            <Text style={styles.headerTitle}>Todo App</Text>
            <TouchableOpacity style={styles.menuBtn} onPress={() => setSidebarVisible(true)}>
              <Text style={styles.menuText}>=</Text>
            </TouchableOpacity>
          </View>
          <Text style={styles.headerSub}>Xin chao {user?.name}. Quan ly cong viec cua ban theo thoi gian thuc.</Text>
        </View>

        {!!error && <Text style={styles.errorText}>{error}</Text>}

        <View style={styles.statsRow}>
          <View style={styles.statBox}>
            <Text style={styles.statLabel}>Total</Text>
            <Text style={styles.statValue}>{todos.length}</Text>
          </View>
          <View style={styles.statBox}>
            <Text style={styles.statLabel}>Done</Text>
            <Text style={styles.statValue}>{todos.filter((item) => item.completed).length}</Text>
          </View>
          <View style={styles.statBox}>
            <Text style={styles.statLabel}>Pending</Text>
            <Text style={styles.statValue}>{todos.filter((item) => !item.completed).length}</Text>
          </View>
        </View>

        <FlatList
          data={todos}
          keyExtractor={(item) => item.id}
          refreshing={refreshing}
          onRefresh={refreshTodos}
          renderItem={({ item }) => (
            <View style={styles.card}>
              <TouchableOpacity
                style={[styles.checkbox, item.completed && styles.checkboxChecked]}
                onPress={() => toggleTodo(item.id)}
              >
                {item.completed ? <Text style={styles.checkText}>v</Text> : null}
              </TouchableOpacity>

              <View style={styles.todoBody}>
                <Text style={[styles.todoTitle, item.completed && styles.todoTitleDone]}>{item.title}</Text>
                {!!item.description && <Text style={styles.todoDesc}>{item.description}</Text>}
              </View>

              <View style={styles.actionCol}>
                <TouchableOpacity style={styles.editBtn} onPress={() => openEditModal(item)}>
                  <Text style={styles.btnText}>Edit</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.deleteBtn} onPress={() => removeTodo(item.id, item.title)}>
                  <Text style={styles.deleteText}>Delete</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}
        />
      </SafeAreaView>

      <TouchableOpacity style={styles.fab} onPress={openCreateModal}>
        <Text style={styles.fabText}>+</Text>
      </TouchableOpacity>

      <Modal visible={modalVisible} transparent animationType="fade" onRequestClose={() => setModalVisible(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>{editingTodo ? 'Edit Todo' : 'Add Todo'}</Text>
            <TextInput
              style={styles.input}
              value={title}
              onChangeText={setTitle}
              placeholder="Title"
              placeholderTextColor={theme.textMuted}
            />
            <TextInput
              style={[styles.input, styles.textArea]}
              value={description}
              onChangeText={setDescription}
              placeholder="Description"
              placeholderTextColor={theme.textMuted}
              multiline
            />
            <View style={styles.modalRow}>
              <TouchableOpacity
                style={styles.cancelBtn}
                onPress={() => {
                  setModalVisible(false);
                  clearAuthError();
                }}
              >
                <Text style={styles.btnText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.submitBtn} onPress={saveTodo}>
                <Text style={styles.deleteText}>{editingTodo ? 'Update' : 'Create'}</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      <SlideBar isVisible={sidebarVisible} onClose={() => setSidebarVisible(false)} />
    </View>
  );
}
