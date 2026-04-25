import React, { useState } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, TextInput,
  StyleSheet, Alert, ActivityIndicator, Modal,
} from 'react-native';
import { createCustomTask } from '../services/firebaseService';

const CATEGORIES = [
  { label: 'Physiotherapy',  icon: '🏃' },
  { label: 'Nutrition',      icon: '🥗' },
  { label: 'Mental Health',  icon: '🧠' },
  { label: 'Cardiology',     icon: '❤️' },
  { label: 'General Health', icon: '🩺' },
  { label: 'Fitness',        icon: '💪' },
  { label: 'Medication',     icon: '💊' },
  { label: 'Sleep',          icon: '😴' },
  { label: 'Hydration',      icon: '💧' },
  { label: 'Other',          icon: '📋' },
];

const PRIORITIES = [
  { label: 'High',   value: 'high',   color: '#C62828', bg: '#FFEBEE', icon: '🔴' },
  { label: 'Medium', value: 'medium', color: '#E65100', bg: '#FFF3E0', icon: '🟡' },
  { label: 'Low',    value: 'low',    color: '#2E7D32', bg: '#E8F5E9', icon: '🟢' },
];

export default function CreateTaskScreen({ navigation, employee }) {
  const [form, setForm] = useState({
    title: '', details: '', category: '', priority: 'medium', dueDate: '',
  });
  const [loading, setLoading] = useState(false);
  const [categoryModal, setCategoryModal] = useState(false);

  const set = (key, val) => setForm(prev => ({ ...prev, [key]: val }));

  const selectedCategory = CATEGORIES.find(c => c.label === form.category);

  const handleSave = async () => {
    if (!form.title.trim()) return Alert.alert('Error', 'Task name is required');
    if (!form.category)     return Alert.alert('Error', 'Please select a category');
    setLoading(true);
    try {
      await createCustomTask(employee.employeeId, form);
      Alert.alert('Success', 'Task created!', [{ text: 'OK', onPress: () => navigation.goBack() }]);
    } catch (e) {
      Alert.alert('Error', e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>

      {/* Task Name */}
      <Text style={styles.sectionTitle}>TASK NAME *</Text>
      <View style={styles.card}>
        <TextInput
          style={styles.input}
          placeholder="e.g. Morning walk for 30 minutes"
          value={form.title}
          onChangeText={v => set('title', v)}
          maxLength={80}
        />
      </View>

      {/* Details */}
      <Text style={styles.sectionTitle}>DETAILS</Text>
      <View style={styles.card}>
        <TextInput
          style={[styles.input, { height: 90 }]}
          placeholder="Add more details about this task..."
          value={form.details}
          onChangeText={v => set('details', v)}
          multiline
        />
      </View>

      {/* Category */}
      <Text style={styles.sectionTitle}>CATEGORY *</Text>
      <TouchableOpacity style={styles.card} onPress={() => setCategoryModal(true)}>
        <View style={styles.dropdownRow}>
          {selectedCategory ? (
            <View style={styles.selectedCategory}>
              <Text style={styles.selectedCategoryIcon}>{selectedCategory.icon}</Text>
              <Text style={styles.selectedCategoryText}>{selectedCategory.label}</Text>
            </View>
          ) : (
            <Text style={styles.dropdownPlaceholder}>Select a category...</Text>
          )}
          <Text style={styles.dropdownArrow}>▼</Text>
        </View>
      </TouchableOpacity>

      {/* Priority */}
      <Text style={styles.sectionTitle}>PRIORITY</Text>
      <View style={styles.priorityRow}>
        {PRIORITIES.map(p => (
          <TouchableOpacity
            key={p.value}
            style={[styles.priorityChip, form.priority === p.value && { backgroundColor: p.bg, borderColor: p.color }]}
            onPress={() => set('priority', p.value)}
          >
            <Text style={styles.priorityIcon}>{p.icon}</Text>
            <Text style={[styles.priorityLabel, form.priority === p.value && { color: p.color, fontWeight: '700' }]}>
              {p.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Due Date */}
      <Text style={styles.sectionTitle}>DUE DATE</Text>
      <View style={styles.card}>
        <TextInput
          style={styles.input}
          placeholder="YYYY-MM-DD (e.g. 2025-06-20)"
          value={form.dueDate}
          onChangeText={v => set('dueDate', v)}
          keyboardType="numeric"
        />
      </View>

      {/* Save Button */}
      <TouchableOpacity style={styles.saveBtn} onPress={handleSave} disabled={loading}>
        {loading
          ? <ActivityIndicator color="#fff" />
          : <Text style={styles.saveBtnText}>✅ Save Task</Text>
        }
      </TouchableOpacity>

      {/* Category Modal */}
      <Modal visible={categoryModal} transparent animationType="slide">
        <TouchableOpacity style={styles.modalOverlay} onPress={() => setCategoryModal(false)}>
          <View style={styles.modalSheet}>
            <Text style={styles.modalTitle}>Select Category</Text>
            <ScrollView showsVerticalScrollIndicator={false}>
              {CATEGORIES.map(c => (
                <TouchableOpacity
                  key={c.label}
                  style={[styles.categoryOption, form.category === c.label && styles.categoryOptionActive]}
                  onPress={() => { set('category', c.label); setCategoryModal(false); }}
                >
                  <Text style={styles.categoryOptionIcon}>{c.icon}</Text>
                  <Text style={[styles.categoryOptionText, form.category === c.label && { color: '#1565C0', fontWeight: '700' }]}>
                    {c.label}
                  </Text>
                  {form.category === c.label && <Text style={styles.checkMark}>✓</Text>}
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        </TouchableOpacity>
      </Modal>

    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#faffff' },
  content: { padding: 16, paddingBottom: 40 },
  sectionTitle: { fontSize: 11, fontWeight: '700', color: '#1565C0', letterSpacing: 1.2, marginBottom: 8, marginTop: 16 },
  card: { backgroundColor: '#fff', borderRadius: 14, padding: 14, marginBottom: 4, elevation: 1 },
  input: {
    backgroundColor: '#f8f9fa', borderRadius: 10, padding: 12,
    fontSize: 14, color: '#1a1a1a', borderWidth: 1, borderColor: '#eee',
  },
  dropdownRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 2 },
  selectedCategory: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  selectedCategoryIcon: { fontSize: 22 },
  selectedCategoryText: { fontSize: 15, fontWeight: '600', color: '#1a1a1a' },
  dropdownPlaceholder: { fontSize: 14, color: '#aaa' },
  dropdownArrow: { fontSize: 12, color: '#888' },
  priorityRow: { flexDirection: 'row', gap: 10, marginBottom: 4 },
  priorityChip: {
    flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: 6, padding: 12, borderRadius: 12, backgroundColor: '#fff',
    borderWidth: 1.5, borderColor: '#e0e0e0',
  },
  priorityIcon: { fontSize: 16 },
  priorityLabel: { fontSize: 13, color: '#555' },
  saveBtn: {
    backgroundColor: '#1565C0', borderRadius: 14, padding: 18,
    alignItems: 'center', marginTop: 24, elevation: 4,
    shadowColor: '#1565C0', shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3, shadowRadius: 8,
  },
  saveBtnText: { color: '#fff', fontSize: 16, fontWeight: '700' },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)', justifyContent: 'flex-end' },
  modalSheet: {
    backgroundColor: '#fff', borderTopLeftRadius: 24, borderTopRightRadius: 24,
    padding: 24, paddingBottom: 40, maxHeight: '75%',
  },
  modalTitle: { fontSize: 16, fontWeight: '700', color: '#1a1a1a', marginBottom: 16, textAlign: 'center' },
  categoryOption: {
    flexDirection: 'row', alignItems: 'center', gap: 14,
    padding: 14, borderRadius: 12, marginBottom: 6, backgroundColor: '#f8f9fa',
  },
  categoryOptionActive: { backgroundColor: '#E3F2FD' },
  categoryOptionIcon: { fontSize: 24 },
  categoryOptionText: { fontSize: 15, color: '#333', flex: 1 },
  checkMark: { fontSize: 18, color: '#1565C0', fontWeight: '700' },
});
