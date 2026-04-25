import React, { useState } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, TextInput,
  StyleSheet, Alert, ActivityIndicator, Image,
} from 'react-native';
import { updateEmployeeProfile } from '../services/firebaseService';

const PERSONAL_FIELDS = [
  { key: 'name',             label: 'Full Name',         editable: true },
  { key: 'phone',            label: 'Phone',             editable: true },
  { key: 'emergencyContact', label: 'Emergency Contact', editable: true },
  { key: 'bloodGroup',       label: 'Blood Group',       editable: true },
  { key: 'gender',           label: 'Gender',            editable: false },
  { key: 'dateOfBirth',      label: 'Date of Birth',     editable: false },
];

const EMPLOYMENT_FIELDS = [
  { key: 'department',   label: 'Department',   editable: false },
  { key: 'designation',  label: 'Designation',  editable: false },
  { key: 'employeeType', label: 'Employee Type',editable: false },
  { key: 'workLocation', label: 'Work Location',editable: false },
  { key: 'joiningDate',  label: 'Joining Date', editable: false },
];

const AVATAR_COLORS = ['#1565C0', '#7B1FA2', '#00838F', '#2E7D32', '#E65100'];

export default function ProfileScreen({ navigation, employee, onEmployeeUpdate }) {
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({ ...employee });
  const [loading, setLoading] = useState(false);

  const avatarColor = AVATAR_COLORS[employee.employeeId?.charCodeAt(employee.employeeId.length - 1) % AVATAR_COLORS.length];
  const initials = employee.name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);

  const handleSave = async () => {
    setLoading(true);
    try {
      const editableData = {};
      [...PERSONAL_FIELDS, ...EMPLOYMENT_FIELDS].filter(f => f.editable).forEach(f => { editableData[f.key] = form[f.key]; });
      await updateEmployeeProfile(employee.employeeId, editableData);
      onEmployeeUpdate({ ...employee, ...editableData });
      setEditing(false);
      Alert.alert('Success', 'Profile updated successfully!');
    } catch (e) {
      Alert.alert('Error', e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>

      {/* Profile Header */}
      <View style={styles.profileHeader}>
        <View style={styles.headerTop}>
          <View style={[styles.avatarCircle, { backgroundColor: avatarColor }]}>
            <Text style={styles.avatarText}>{initials}</Text>
          </View>
          <View style={styles.headerInfo}>
            <Text style={styles.fullName}>{employee.name}</Text>
            <Text style={styles.designation}>{employee.designation}</Text>
            <View style={styles.badgeRow}>
              <View style={styles.empIdBadge}>
                <Text style={styles.empIdText}>{employee.employeeId}</Text>
              </View>
              {employee.bloodGroup ? (
                <View style={styles.bloodGroupBadge}>
                  <Text style={styles.bloodGroupText}>🩸 {employee.bloodGroup}</Text>
                </View>
              ) : null}
            </View>
          </View>
        </View>
        <View style={styles.headerActions}>
          <TouchableOpacity
            style={[styles.editBtn, editing && styles.editBtnActive]}
            onPress={() => editing ? handleSave() : setEditing(true)}
            disabled={loading}
          >
            {loading
              ? <ActivityIndicator color="#fff" size="small" />
              : <Text style={styles.editBtnText}>{editing ? '💾  Save Changes' : '✏️  Edit Profile'}</Text>
            }
          </TouchableOpacity>
          {editing && (
            <TouchableOpacity onPress={() => { setForm({ ...employee }); setEditing(false); }}>
              <Text style={styles.cancelText}>Cancel</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* Info Cards */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>PERSONAL INFORMATION</Text>
        {PERSONAL_FIELDS.map(f => (
          <View key={f.key} style={styles.fieldRow}>
            <Text style={styles.fieldLabel}>{f.label}</Text>
            {editing && f.editable ? (
              <TextInput
                style={styles.fieldInput}
                value={form[f.key] || ''}
                onChangeText={val => setForm(prev => ({ ...prev, [f.key]: val }))}
              />
            ) : (
              <Text style={styles.fieldValue}>{form[f.key] || '—'}</Text>
            )}
          </View>
        ))}
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>EMPLOYMENT DETAILS</Text>
        {EMPLOYMENT_FIELDS.map(f => (
          <View key={f.key} style={styles.fieldRow}>
            <Text style={styles.fieldLabel}>{f.label}</Text>
            <Text style={styles.fieldValue}>{employee[f.key] || '—'}</Text>
          </View>
        ))}
      </View>

    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#faffff' },
  content: { paddingBottom: 32 },
  profileHeader: {
    backgroundColor: '#fff',
    paddingVertical: 20,
    paddingHorizontal: 16,
    marginBottom: 12,
    elevation: 2,
  },
  headerTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    marginBottom: 16,
  },
  avatarCircle: {
    width: 72, height: 72, borderRadius: 36,
    justifyContent: 'center', alignItems: 'center',
    elevation: 3, flexShrink: 0,
  },
  avatarText: { fontSize: 26, fontWeight: 'bold', color: '#fff' },
  headerInfo: { flex: 1 },
  fullName: { fontSize: 22, fontWeight: 'bold', color: '#1a1a1a', marginBottom: 2 },
  designation: { fontSize: 13, color: '#666', marginBottom: 8 },
  badgeRow: { flexDirection: 'row', alignItems: 'center', gap: 6, flexWrap: 'wrap' },
  empIdBadge: { backgroundColor: '#E3F2FD', paddingHorizontal: 10, paddingVertical: 3, borderRadius: 20 },
  empIdText: { color: '#1565C0', fontWeight: '700', fontSize: 12 },
  bloodGroupBadge: { backgroundColor: '#FCE4EC', paddingHorizontal: 10, paddingVertical: 3, borderRadius: 20 },
  bloodGroupText: { color: '#C62828', fontWeight: '700', fontSize: 12 },
  headerActions: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  editBtn: {
    flex: 1, backgroundColor: '#1565C0', paddingVertical: 11,
    borderRadius: 10, alignItems: 'center',
  },
  editBtnActive: { backgroundColor: '#2E7D32' },
  editBtnText: { color: '#fff', fontWeight: '700', fontSize: 14 },
  cancelText: { color: '#E53935', fontSize: 13, fontWeight: '600' },
  section: {
    backgroundColor: '#fff', marginHorizontal: 16, marginBottom: 12,
    borderRadius: 14, padding: 16, elevation: 1,
  },
  sectionTitle: {
    fontSize: 11, fontWeight: '700', color: '#1565C0',
    letterSpacing: 1.2, marginBottom: 12,
  },
  fieldRow: {
    flexDirection: 'row', justifyContent: 'space-between',
    alignItems: 'center', paddingVertical: 10,
    borderBottomWidth: 1, borderBottomColor: '#f5f5f5',
  },
  fieldLabel: { fontSize: 13, color: '#888', flex: 1 },
  fieldValue: { fontSize: 13, color: '#1a1a1a', fontWeight: '600', flex: 1.5, textAlign: 'right' },
  fieldInput: {
    flex: 1.5, fontSize: 13, color: '#1a1a1a', fontWeight: '600',
    textAlign: 'right', borderBottomWidth: 1, borderBottomColor: '#1565C0', padding: 2,
  },
});
