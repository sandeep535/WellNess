import React, { useState, useEffect } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, StyleSheet,
  Alert, ActivityIndicator, Modal, FlatList, TextInput,
} from 'react-native';
import { createAppointment, updateAppointment, getDoctors } from '../services/firebaseService';

const APPOINTMENT_TYPES = [
  { label: 'General Physician', icon: '🩺' },
  { label: 'Cardiology',      icon: '❤️' },
  { label: 'Dental',          icon: '🦷' },
  { label: 'Eye Checkup',     icon: '👁️' },
  { label: 'Physiotherapy',   icon: '🏃' },
  { label: 'Nutrition',       icon: '🥗' },
  { label: 'Mental Health',   icon: '🧠' },
  { label: 'Other',           icon: '📋' },
];

const TIME_SLOTS = [
  '08:00 AM', '08:30 AM', '09:00 AM', '09:30 AM',
  '10:00 AM', '10:30 AM', '11:00 AM', '11:30 AM',
  '12:00 PM', '12:30 PM', '02:00 PM', '02:30 PM',
  '03:00 PM', '03:30 PM', '04:00 PM', '04:30 PM',
  '05:00 PM', '05:30 PM',
];

const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const DAYS   = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];

// ─── Mini Calendar ────────────────────────────────────────────────────────────
function CalendarPicker({ selectedDate, onSelect }) {
  const today = new Date();
  const [viewYear,  setViewYear]  = useState(today.getFullYear());
  const [viewMonth, setViewMonth] = useState(today.getMonth());

  const firstDay  = new Date(viewYear, viewMonth, 1).getDay();
  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
  const cells = Array(firstDay).fill(null).concat(
    Array.from({ length: daysInMonth }, (_, i) => i + 1)
  );

  const prevMonth = () => {
    if (viewMonth === 0) { setViewMonth(11); setViewYear(y => y - 1); }
    else setViewMonth(m => m - 1);
  };
  const nextMonth = () => {
    if (viewMonth === 11) { setViewMonth(0); setViewYear(y => y + 1); }
    else setViewMonth(m => m + 1);
  };

  const toStr = d => `${viewYear}-${String(viewMonth + 1).padStart(2,'0')}-${String(d).padStart(2,'0')}`;
  const todayStr = `${today.getFullYear()}-${String(today.getMonth()+1).padStart(2,'0')}-${String(today.getDate()).padStart(2,'0')}`;

  return (
    <View style={cal.wrap}>
      <View style={cal.header}>
        <TouchableOpacity onPress={prevMonth} style={cal.navBtn}><Text style={cal.navText}>‹</Text></TouchableOpacity>
        <Text style={cal.monthLabel}>{MONTHS[viewMonth]} {viewYear}</Text>
        <TouchableOpacity onPress={nextMonth} style={cal.navBtn}><Text style={cal.navText}>›</Text></TouchableOpacity>
      </View>
      <View style={cal.dayRow}>
        {DAYS.map(d => <Text key={d} style={cal.dayLabel}>{d}</Text>)}
      </View>
      <View style={cal.grid}>
        {cells.map((day, i) => {
          if (!day) return <View key={`e${i}`} style={cal.cell} />;
          const str = toStr(day);
          const isPast     = str < todayStr;
          const isSelected = str === selectedDate;
          const isToday    = str === todayStr;
          return (
            <TouchableOpacity
              key={str}
              style={[cal.cell, isSelected && cal.cellSelected, isToday && !isSelected && cal.cellToday, isPast && cal.cellPast]}
              onPress={() => !isPast && onSelect(str)}
              disabled={isPast}
            >
              <Text style={[cal.cellText, isSelected && cal.cellTextSelected, isPast && cal.cellTextPast]}>
                {day}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}

// ─── Main Screen ──────────────────────────────────────────────────────────────
export default function CreateAppointmentScreen({ navigation, route, employee }) {
  const { mode, appointment } = route.params || {};
  const isReschedule = mode === 'reschedule';

  const [form, setForm] = useState({
    type:       isReschedule ? appointment.type      : '',
    doctorId:   isReschedule ? appointment.doctorId  : '',
    doctorName: isReschedule ? appointment.doctorName: '',
    designation:isReschedule ? appointment.designation:'',
    clinicName: isReschedule ? appointment.clinicName: '',
    address:    isReschedule ? appointment.address   : '',
    date:       isReschedule ? appointment.date      : '',
    time:       isReschedule ? appointment.time      : '',
    notes:      isReschedule ? appointment.notes     : '',
  });

  const [doctors,      setDoctors]      = useState([]);
  const [doctorModal,  setDoctorModal]  = useState(false);
  const [doctorSearch, setDoctorSearch] = useState('');
  const [loading,      setLoading]      = useState(false);

  useEffect(() => {
    getDoctors().then(setDoctors).catch(() => {});
  }, []);

  const set = (key, val) => setForm(prev => ({ ...prev, [key]: val }));

  const selectDoctor = doc => {
    setForm(prev => ({
      ...prev,
      doctorId:    doc.id,
      doctorName:  doc.name,
      designation: doc.designation,
      clinicName:  doc.clinicName,
      address:     doc.address,
    }));
    setDoctorModal(false);
    setDoctorSearch('');
  };

  const filteredDoctors = doctors.filter(d =>
    d.name.toLowerCase().includes(doctorSearch.toLowerCase()) ||
    d.designation.toLowerCase().includes(doctorSearch.toLowerCase()) ||
    d.specialization.toLowerCase().includes(doctorSearch.toLowerCase())
  );

  const handleSubmit = async () => {
    if (!form.type || !form.doctorId || !form.date || !form.time)
      return Alert.alert('Error', 'Please fill all required fields');
    setLoading(true);
    try {
      if (isReschedule) {
        await updateAppointment(appointment.id, { ...form, status: 'rescheduled' });
        Alert.alert('Success', 'Appointment rescheduled!', [{ text: 'OK', onPress: () => navigation.goBack() }]);
      } else {
        await createAppointment(employee.employeeId, form);
        Alert.alert('Success', 'Appointment booked!', [{ text: 'OK', onPress: () => navigation.goBack() }]);
      }
    } catch (e) {
      Alert.alert('Error', e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>

      {/* Appointment Type */}
      <Text style={styles.sectionTitle}>APPOINTMENT TYPE *</Text>
      <View style={styles.typeGrid}>
        {APPOINTMENT_TYPES.map(t => (
          <TouchableOpacity
            key={t.label}
            style={[styles.typeChip, form.type === t.label && styles.typeChipActive]}
            onPress={() => set('type', t.label)}
          >
            <Text style={styles.typeChipIcon}>{t.icon}</Text>
            <Text style={[styles.typeChipText, form.type === t.label && styles.typeChipTextActive]}>{t.label}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Doctor Selector */}
      <Text style={styles.sectionTitle}>SELECT DOCTOR *</Text>
      <TouchableOpacity style={styles.doctorSelector} onPress={() => setDoctorModal(true)}>
        {form.doctorId ? (
          <View style={styles.selectedDoctor}>
            <View style={styles.doctorAvatar}>
              <Text style={styles.doctorAvatarText}>
                {form.doctorName.split(' ').slice(1).map(n => n[0]).join('').slice(0,2)}
              </Text>
            </View>
            <View style={styles.doctorInfo}>
              <Text style={styles.doctorName}>{form.doctorName}</Text>
              <Text style={styles.doctorDesig}>{form.designation}</Text>
              <Text style={styles.doctorClinic}>🏥 {form.clinicName}</Text>
            </View>
            <Text style={styles.changeText}>Change</Text>
          </View>
        ) : (
          <View style={styles.doctorPlaceholder}>
            <Text style={styles.doctorPlaceholderIcon}>👨‍⚕️</Text>
            <Text style={styles.doctorPlaceholderText}>Tap to select a doctor</Text>
            <Text style={styles.dropdownArrow}>›</Text>
          </View>
        )}
      </TouchableOpacity>

      {/* Date Calendar */}
      <Text style={styles.sectionTitle}>SELECT DATE *</Text>
      <View style={styles.card}>
        <CalendarPicker selectedDate={form.date} onSelect={d => set('date', d)} />
        {form.date ? (
          <View style={styles.selectedDateBadge}>
            <Text style={styles.selectedDateText}>📅 Selected: {form.date}</Text>
          </View>
        ) : null}
      </View>

      {/* Time Slots */}
      <Text style={styles.sectionTitle}>SELECT TIME *</Text>
      <View style={styles.card}>
        <View style={styles.timeGrid}>
          {TIME_SLOTS.map(t => (
            <TouchableOpacity
              key={t}
              style={[styles.timeChip, form.time === t && styles.timeChipActive]}
              onPress={() => set('time', t)}
            >
              <Text style={[styles.timeChipText, form.time === t && styles.timeChipTextActive]}>{t}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Notes */}
      <Text style={styles.sectionTitle}>NOTES (OPTIONAL)</Text>
      <View style={styles.card}>
        <TextInput
          style={styles.notesInput}
          placeholder="Any special instructions or symptoms..."
          value={form.notes}
          onChangeText={v => set('notes', v)}
          multiline
        />
      </View>

      {/* Submit */}
      <TouchableOpacity style={styles.submitBtn} onPress={handleSubmit} disabled={loading}>
        {loading
          ? <ActivityIndicator color="#fff" />
          : <Text style={styles.submitText}>{isReschedule ? '🔄 Reschedule Appointment' : '📅 Book Appointment'}</Text>
        }
      </TouchableOpacity>

      {/* Doctor Modal */}
      <Modal visible={doctorModal} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalSheet}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Select Doctor</Text>
              <TouchableOpacity onPress={() => { setDoctorModal(false); setDoctorSearch(''); }}>
                <Text style={styles.modalClose}>✕</Text>
              </TouchableOpacity>
            </View>
            <TextInput
              style={styles.searchInput}
              placeholder="🔍 Search by name or specialization..."
              value={doctorSearch}
              onChangeText={setDoctorSearch}
            />
            <FlatList
              data={filteredDoctors}
              keyExtractor={item => item.id}
              showsVerticalScrollIndicator={false}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={[styles.doctorOption, form.doctorId === item.id && styles.doctorOptionActive]}
                  onPress={() => selectDoctor(item)}
                >
                  <View style={[styles.doctorAvatar, { backgroundColor: '#7B1FA2' }]}>
                    <Text style={styles.doctorAvatarText}>
                      {item.name.split(' ').slice(1).map(n => n[0]).join('').slice(0,2)}
                    </Text>
                  </View>
                  <View style={styles.doctorOptionInfo}>
                    <Text style={styles.doctorOptionName}>{item.name}</Text>
                    <Text style={styles.doctorOptionDesig}>{item.designation}</Text>
                    <Text style={styles.doctorOptionClinic}>🏥 {item.clinicName}</Text>
                    <Text style={styles.doctorOptionAddr}>📍 {item.address}</Text>
                  </View>
                  {form.doctorId === item.id && <Text style={styles.checkMark}>✓</Text>}
                </TouchableOpacity>
              )}
            />
          </View>
        </View>
      </Modal>

    </ScrollView>
  );
}

// ─── Calendar Styles ──────────────────────────────────────────────────────────
const cal = StyleSheet.create({
  wrap:            { paddingBottom: 4 },
  header:          { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  navBtn:          { padding: 8 },
  navText:         { fontSize: 22, color: '#1565C0', fontWeight: '700' },
  monthLabel:      { fontSize: 15, fontWeight: '700', color: '#1a1a1a' },
  dayRow:          { flexDirection: 'row', marginBottom: 6 },
  dayLabel:        { flex: 1, textAlign: 'center', fontSize: 11, color: '#888', fontWeight: '600' },
  grid:            { flexDirection: 'row', flexWrap: 'wrap' },
  cell:            { width: '14.28%', aspectRatio: 1, justifyContent: 'center', alignItems: 'center', marginBottom: 4 },
  cellSelected:    { backgroundColor: '#1565C0', borderRadius: 20 },
  cellToday:       { backgroundColor: '#E3F2FD', borderRadius: 20 },
  cellPast:        { opacity: 0.3 },
  cellText:        { fontSize: 13, color: '#1a1a1a', fontWeight: '500' },
  cellTextSelected:{ color: '#fff', fontWeight: '700' },
  cellTextPast:    { color: '#aaa' },
});

// ─── Screen Styles ────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  container:           { flex: 1, backgroundColor: '#faffff' },
  content:             { padding: 16, paddingBottom: 40 },
  sectionTitle:        { fontSize: 11, fontWeight: '700', color: '#1565C0', letterSpacing: 1.2, marginBottom: 10, marginTop: 16 },
  card:                { backgroundColor: '#fff', borderRadius: 14, padding: 16, marginBottom: 4, elevation: 1 },
  typeGrid:            { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 4 },
  typeChip:            { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 12, paddingVertical: 8, borderRadius: 20, backgroundColor: '#fff', borderWidth: 1.5, borderColor: '#ddd' },
  typeChipActive:      { backgroundColor: '#1565C0', borderColor: '#1565C0' },
  typeChipIcon:        { fontSize: 14 },
  typeChipText:        { fontSize: 12, color: '#555', fontWeight: '600' },
  typeChipTextActive:  { color: '#fff' },
  doctorSelector:      { backgroundColor: '#fff', borderRadius: 14, padding: 16, elevation: 1, marginBottom: 4 },
  selectedDoctor:      { flexDirection: 'row', alignItems: 'center', gap: 12 },
  doctorAvatar:        { width: 48, height: 48, borderRadius: 24, backgroundColor: '#1565C0', justifyContent: 'center', alignItems: 'center' },
  doctorAvatarText:    { color: '#fff', fontWeight: '700', fontSize: 16 },
  doctorInfo:          { flex: 1 },
  doctorName:          { fontSize: 15, fontWeight: '700', color: '#1a1a1a' },
  doctorDesig:         { fontSize: 12, color: '#7B1FA2', fontWeight: '600', marginTop: 2 },
  doctorClinic:        { fontSize: 12, color: '#888', marginTop: 2 },
  changeText:          { fontSize: 12, color: '#1565C0', fontWeight: '700' },
  doctorPlaceholder:   { flexDirection: 'row', alignItems: 'center', gap: 12 },
  doctorPlaceholderIcon:{ fontSize: 28 },
  doctorPlaceholderText:{ flex: 1, fontSize: 14, color: '#aaa' },
  dropdownArrow:       { fontSize: 20, color: '#888' },
  selectedDateBadge:   { backgroundColor: '#E3F2FD', borderRadius: 10, padding: 10, marginTop: 10, alignItems: 'center' },
  selectedDateText:    { color: '#1565C0', fontWeight: '700', fontSize: 14 },
  timeGrid:            { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  timeChip:            { paddingHorizontal: 12, paddingVertical: 8, borderRadius: 10, backgroundColor: '#faffff', borderWidth: 1, borderColor: '#e0e0e0' },
  timeChipActive:      { backgroundColor: '#1565C0', borderColor: '#1565C0' },
  timeChipText:        { fontSize: 12, color: '#555', fontWeight: '600' },
  timeChipTextActive:  { color: '#fff' },
  notesInput:          { backgroundColor: '#f8f9fa', borderRadius: 10, padding: 12, fontSize: 14, color: '#1a1a1a', height: 80, borderWidth: 1, borderColor: '#eee' },
  submitBtn:           { backgroundColor: '#1565C0', borderRadius: 14, padding: 18, alignItems: 'center', marginTop: 20, elevation: 4 },
  submitText:          { color: '#fff', fontSize: 16, fontWeight: '700' },
  modalOverlay:        { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  modalSheet:          { backgroundColor: '#fff', borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 20, maxHeight: '80%' },
  modalHeader:         { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 },
  modalTitle:          { fontSize: 17, fontWeight: '700', color: '#1a1a1a' },
  modalClose:          { fontSize: 18, color: '#888', padding: 4 },
  searchInput:         { backgroundColor: '#faffff', borderRadius: 12, padding: 12, fontSize: 14, marginBottom: 12 },
  doctorOption:        { flexDirection: 'row', alignItems: 'flex-start', gap: 12, padding: 14, borderRadius: 12, marginBottom: 8, backgroundColor: '#f8f9fa' },
  doctorOptionActive:  { backgroundColor: '#E3F2FD' },
  doctorOptionInfo:    { flex: 1 },
  doctorOptionName:    { fontSize: 15, fontWeight: '700', color: '#1a1a1a' },
  doctorOptionDesig:   { fontSize: 12, color: '#7B1FA2', fontWeight: '600', marginTop: 2 },
  doctorOptionClinic:  { fontSize: 12, color: '#555', marginTop: 3 },
  doctorOptionAddr:    { fontSize: 11, color: '#888', marginTop: 2 },
  checkMark:           { fontSize: 18, color: '#1565C0', fontWeight: '700', alignSelf: 'center' },
});
