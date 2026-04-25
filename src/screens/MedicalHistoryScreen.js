import React, { useState, useEffect } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, TextInput,
  StyleSheet, Alert, ActivityIndicator, Modal,
} from 'react-native';
import { saveMedicalHistory, getMedicalHistory } from '../services/firebaseService';

const SECTIONS = [
  {
    key:         'chronicConditions',
    label:       'Chronic Conditions or Illnesses',
    icon:        '🫀',
    color:       '#C62828',
    bg:          '#FFEBEE',
    chipBg:      '#FFCDD2',
    placeholder: 'e.g. Diabetes Type 2',
  },
  {
    key:         'currentMedications',
    label:       'Current Medications',
    icon:        '💊',
    color:       '#1565C0',
    bg:          '#E3F2FD',
    chipBg:      '#BBDEFB',
    placeholder: 'e.g. Metformin 500mg',
  },
  {
    key:         'knownAllergies',
    label:       'Known Allergies',
    icon:        '⚠️',
    color:       '#E65100',
    bg:          '#FFF3E0',
    chipBg:      '#FFE0B2',
    placeholder: 'e.g. Penicillin',
  },
  {
    key:         'previousSurgeries',
    label:       'Previous Surgeries',
    icon:        '🏥',
    color:       '#6A1B9A',
    bg:          '#F3E5F5',
    chipBg:      '#E1BEE7',
    placeholder: 'e.g. Appendectomy (2018)',
  },
  {
    key:         'familyMedicalHistory',
    label:       'Relevant Family Medical History',
    icon:        '👨‍👩‍👧',
    color:       '#2E7D32',
    bg:          '#E8F5E9',
    chipBg:      '#C8E6C9',
    placeholder: 'e.g. Father — Heart disease',
  },
];

const EMPTY = {
  chronicConditions:    [],
  currentMedications:   [],
  knownAllergies:       [],
  previousSurgeries:    [],
  familyMedicalHistory: [],
};

export default function MedicalHistoryScreen({ employee }) {
  const [loading,  setLoading]  = useState(true);
  const [saving,   setSaving]   = useState(false);
  const [data,     setData]     = useState(EMPTY);
  const [modal,    setModal]    = useState(null); // { key, label, placeholder, color, bg }
  const [input,    setInput]    = useState('');

  useEffect(() => { loadHistory(); }, []);

  const loadHistory = async () => {
    try {
      const saved = await getMedicalHistory(employee.employeeId);
      if (saved) {
        setData({
          chronicConditions:    Array.isArray(saved.chronicConditions)    ? saved.chronicConditions    : [],
          currentMedications:   Array.isArray(saved.currentMedications)   ? saved.currentMedications   : [],
          knownAllergies:       Array.isArray(saved.knownAllergies)        ? saved.knownAllergies        : [],
          previousSurgeries:    Array.isArray(saved.previousSurgeries)     ? saved.previousSurgeries     : [],
          familyMedicalHistory: Array.isArray(saved.familyMedicalHistory)  ? saved.familyMedicalHistory  : [],
        });
      }
    } catch (e) {
      Alert.alert('Error', e.message);
    } finally {
      setLoading(false);
    }
  };

  const handleAdd = () => {
    const val = input.trim();
    if (!val) return;
    const existing = Array.isArray(data[modal.key]) ? data[modal.key] : [];
    const updated = { ...data, [modal.key]: [...existing, val] };
    setData(updated);
    setInput('');
    autoSave(updated);
  };

  const handleRemove = (key, index) => {
    const existing = Array.isArray(data[key]) ? data[key] : [];
    const updated = { ...data, [key]: existing.filter((_, i) => i !== index) };
    setData(updated);
    autoSave(updated);
  };

  const autoSave = async (updated) => {
    setSaving(true);
    try {
      await saveMedicalHistory(employee.employeeId, updated);
    } catch (e) {
      Alert.alert('Error', e.message);
    } finally {
      setSaving(false);
    }
  };

  const totalEntries = Object.values(data).reduce((sum, arr) => sum + (Array.isArray(arr) ? arr.length : 0), 0);

  if (loading) return <ActivityIndicator style={styles.center} size="large" color="#1565C0" />;

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>

      {/* Header */}
      <View style={styles.headerCard}>
        <Text style={styles.headerIcon}>🏥</Text>
        <View style={styles.headerInfo}>
          <Text style={styles.headerTitle}>Medical History</Text>
          <Text style={styles.headerSubtitle}>
            {totalEntries > 0 ? `${totalEntries} record${totalEntries > 1 ? 's' : ''} saved` : 'No records yet — tap + to add'}
          </Text>
        </View>
        {saving && <ActivityIndicator size="small" color="#1565C0" />}
      </View>

      {/* Sections */}
      {SECTIONS.map(section => (
        <View key={section.key} style={styles.sectionCard}>

          {/* Section Header */}
          <View style={[styles.sectionHeader, { backgroundColor: section.bg }]}>
            <Text style={styles.sectionIcon}>{section.icon}</Text>
            <Text style={[styles.sectionLabel, { color: section.color }]}>{section.label}</Text>
            <TouchableOpacity
              style={[styles.addBtn, { backgroundColor: section.color }]}
              onPress={() => { setModal(section); setInput(''); }}
            >
              <Text style={styles.addBtnText}>+ Add</Text>
            </TouchableOpacity>
          </View>

          {/* Chips */}
          <View style={styles.chipsWrap}>
            {(!Array.isArray(data[section.key]) || data[section.key].length === 0) ? (
              <Text style={styles.emptyChipText}>No entries yet</Text>
            ) : (
              data[section.key].map((item, index) => (
                <View key={index} style={[styles.chip, { backgroundColor: section.chipBg }]}>
                  <Text style={[styles.chipText, { color: section.color }]}>{item}</Text>
                  <TouchableOpacity
                    style={styles.chipRemove}
                    onPress={() => Alert.alert(
                      'Remove Entry',
                      `Remove "${item}"?`,
                      [
                        { text: 'Cancel', style: 'cancel' },
                        { text: 'Remove', style: 'destructive', onPress: () => handleRemove(section.key, index) },
                      ]
                    )}
                  >
                    <Text style={[styles.chipRemoveText, { color: section.color }]}>✕</Text>
                  </TouchableOpacity>
                </View>
              ))
            )}
          </View>
        </View>
      ))}

      {totalEntries > 0 && (
        <View style={styles.secureNote}>
          <Text style={styles.secureNoteText}>🔒 Your medical data is stored securely</Text>
        </View>
      )}

      {/* Add Entry Modal */}
      <Modal visible={!!modal} transparent animationType="slide">
        <TouchableOpacity style={styles.modalOverlay} onPress={() => setModal(null)}>
          <View style={styles.modalSheet}>
            {modal && (
              <>
                <View style={[styles.modalHeader, { backgroundColor: modal.bg }]}>
                  <Text style={styles.modalIcon}>{modal.icon}</Text>
                  <Text style={[styles.modalTitle, { color: modal.color }]}>{modal.label}</Text>
                </View>

                {/* Existing entries in modal */}
                {Array.isArray(data[modal.key]) && data[modal.key].length > 0 && (
                  <View style={styles.modalExisting}>
                    <Text style={styles.modalExistingLabel}>Added so far:</Text>
                    <View style={styles.chipsWrap}>
                      {(Array.isArray(data[modal.key]) ? data[modal.key] : []).map((item, index) => (
                        <View key={index} style={[styles.chip, { backgroundColor: modal.chipBg }]}>
                          <Text style={[styles.chipText, { color: modal.color }]}>{item}</Text>
                          <TouchableOpacity onPress={() => handleRemove(modal.key, index)}>
                            <Text style={[styles.chipRemoveText, { color: modal.color }]}>✕</Text>
                          </TouchableOpacity>
                        </View>
                      ))}
                    </View>
                  </View>
                )}

                <Text style={styles.modalInputLabel}>Add new entry:</Text>
                <TextInput
                  style={[styles.modalInput, { borderColor: modal.color }]}
                  placeholder={modal.placeholder}
                  placeholderTextColor="#bbb"
                  value={input}
                  onChangeText={setInput}
                  autoFocus
                  onSubmitEditing={handleAdd}
                  returnKeyType="done"
                />
                <TouchableOpacity
                  style={[styles.modalAddBtn, { backgroundColor: modal.color }]}
                  onPress={handleAdd}
                >
                  <Text style={styles.modalAddBtnText}>+ Add Entry</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.modalDoneBtn} onPress={() => setModal(null)}>
                  <Text style={styles.modalDoneBtnText}>Done</Text>
                </TouchableOpacity>
              </>
            )}
          </View>
        </TouchableOpacity>
      </Modal>

    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container:          { flex: 1, backgroundColor: '#faffff' },
  content:            { padding: 16, paddingBottom: 40 },
  center:             { flex: 1, justifyContent: 'center', alignItems: 'center' },
  headerCard:         {
    backgroundColor: '#fff', borderRadius: 16, padding: 16,
    flexDirection: 'row', alignItems: 'center', gap: 14,
    marginBottom: 14, elevation: 2,
  },
  headerIcon:         { fontSize: 40 },
  headerInfo:         { flex: 1 },
  headerTitle:        { fontSize: 18, fontWeight: '700', color: '#1a1a1a' },
  headerSubtitle:     { fontSize: 12, color: '#888', marginTop: 2 },
  sectionCard:        {
    backgroundColor: '#fff', borderRadius: 14,
    marginBottom: 12, overflow: 'hidden', elevation: 1,
  },
  sectionHeader:      {
    flexDirection: 'row', alignItems: 'center',
    gap: 10, padding: 12,
  },
  sectionIcon:        { fontSize: 20 },
  sectionLabel:       { flex: 1, fontSize: 13, fontWeight: '700' },
  addBtn:             { paddingHorizontal: 14, paddingVertical: 6, borderRadius: 16 },
  addBtnText:         { color: '#fff', fontSize: 12, fontWeight: '700' },
  chipsWrap:          { flexDirection: 'row', flexWrap: 'wrap', gap: 8, padding: 12 },
  chip:               {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    paddingHorizontal: 12, paddingVertical: 7, borderRadius: 20,
  },
  chipText:           { fontSize: 13, fontWeight: '600' },
  chipRemove:         { padding: 2 },
  chipRemoveText:     { fontSize: 12, fontWeight: '700' },
  emptyChipText:      { fontSize: 12, color: '#bbb', fontStyle: 'italic', padding: 4 },
  secureNote:         { backgroundColor: '#E8F5E9', borderRadius: 10, padding: 12, alignItems: 'center', marginTop: 4 },
  secureNoteText:     { fontSize: 12, color: '#2E7D32', fontWeight: '600' },
  modalOverlay:       { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  modalSheet:         {
    backgroundColor: '#fff', borderTopLeftRadius: 24,
    borderTopRightRadius: 24, paddingBottom: 40, overflow: 'hidden',
  },
  modalHeader:        { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 16 },
  modalIcon:          { fontSize: 24 },
  modalTitle:         { fontSize: 15, fontWeight: '700', flex: 1 },
  modalExisting:      { paddingHorizontal: 16, paddingTop: 8 },
  modalExistingLabel: { fontSize: 11, color: '#888', fontWeight: '600', marginBottom: 8 },
  modalInputLabel:    { fontSize: 12, color: '#555', fontWeight: '600', paddingHorizontal: 16, marginTop: 12, marginBottom: 6 },
  modalInput:         {
    marginHorizontal: 16, padding: 14, borderRadius: 12,
    borderWidth: 1.5, fontSize: 14, color: '#1a1a1a',
    backgroundColor: '#f8f9fa',
  },
  modalAddBtn:        { margin: 16, borderRadius: 12, padding: 14, alignItems: 'center' },
  modalAddBtnText:    { color: '#fff', fontSize: 15, fontWeight: '700' },
  modalDoneBtn:       { alignItems: 'center', paddingBottom: 8 },
  modalDoneBtnText:   { color: '#888', fontSize: 14 },
});
