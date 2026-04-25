import React, { useState, useCallback } from 'react';
import {
  View, Text, FlatList, TouchableOpacity,
  StyleSheet, Alert, ActivityIndicator,
} from 'react-native';
import { getAppointments, cancelAppointment } from '../services/firebaseService';
import { useFocusEffect } from '@react-navigation/native';

const TYPE_ICONS = {
  'General Physician': '🩺', 'Cardiology': '❤️', 'Dental': '🦷',
  'Eye Checkup': '👁️', 'Physiotherapy': '🏃', 'Nutrition': '🥗',
  'Mental Health': '🧠', 'Other': '📋',
};

const STATUS_COLORS = {
  upcoming:    { bg: '#E3F2FD', text: '#1565C0' },
  rescheduled: { bg: '#FFF3E0', text: '#E65100' },
  cancelled:   { bg: '#FFEBEE', text: '#C62828' },
  completed:   { bg: '#E8F5E9', text: '#2E7D32' },
};

const TABS = [
  { key: 'upcoming', label: '📅 Upcoming', icon: '📅' },
  { key: 'past',     label: '🕐 Past',     icon: '🕐' },
  { key: 'cancelled',label: '✕ Cancelled', icon: '✕'  },
];

export default function AppointmentsScreen({ navigation, employee }) {
  const [appointments, setAppointments] = useState([]);
  const [loading,      setLoading]      = useState(true);
  const [tab,          setTab]          = useState('upcoming');

  useFocusEffect(useCallback(() => { loadAppointments(); }, []));

  const loadAppointments = async () => {
    setLoading(true);
    try {
      const data = await getAppointments(employee.employeeId);
      setAppointments(data);
    } catch (e) {
      Alert.alert('Error', e.message);
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = appt => {
    Alert.alert(
      'Cancel Appointment',
      `Cancel your ${appt.type} with ${appt.doctorName} on ${appt.date} at ${appt.time}?`,
      [
        { text: 'No', style: 'cancel' },
        {
          text: 'Yes, Cancel', style: 'destructive',
          onPress: async () => {
            await cancelAppointment(appt.id);
            loadAppointments();
          },
        },
      ]
    );
  };

  const today = new Date().toISOString().split('T')[0];

  const filtered = appointments.filter(a => {
    if (tab === 'upcoming')  return a.date >= today && a.status !== 'cancelled';
    if (tab === 'past')      return a.date < today  && a.status !== 'cancelled';
    if (tab === 'cancelled') return a.status === 'cancelled';
    return true;
  });

  const counts = {
    upcoming:  appointments.filter(a => a.date >= today && a.status !== 'cancelled').length,
    past:      appointments.filter(a => a.date < today  && a.status !== 'cancelled').length,
    cancelled: appointments.filter(a => a.status === 'cancelled').length,
  };

  const isToday    = date => date === today;
  const isUpcoming = appt => appt.date >= today && appt.status !== 'cancelled';

  const renderItem = ({ item }) => {
    const statusStyle = STATUS_COLORS[item.status] || STATUS_COLORS.upcoming;
    const canAct      = isUpcoming(item);
    const todayAppt   = isToday(item.date);

    return (
      <View style={[styles.card, todayAppt && styles.cardToday]}>
        {todayAppt && (
          <View style={styles.todayBanner}>
            <Text style={styles.todayBannerText}>⭐ TODAY'S APPOINTMENT</Text>
          </View>
        )}

        {/* Header */}
        <View style={styles.cardHeader}>
          <View style={styles.typeRow}>
            <Text style={styles.typeIcon}>{TYPE_ICONS[item.type] || '📋'}</Text>
            <Text style={styles.typeName}>{item.type}</Text>
          </View>
          <View style={[styles.statusBadge, { backgroundColor: statusStyle.bg }]}>
            <Text style={[styles.statusText, { color: statusStyle.text }]}>
              {item.status.toUpperCase()}
            </Text>
          </View>
        </View>

        {/* Doctor Info */}
        <View style={styles.doctorRow}>
          <View style={styles.doctorAvatar}>
            <Text style={styles.doctorAvatarText}>
              {item.doctorName?.split(' ').slice(1).map(n => n[0]).join('').slice(0,2) || 'DR'}
            </Text>
          </View>
          <View style={styles.doctorDetails}>
            <Text style={styles.doctorName}>{item.doctorName}</Text>
            {item.designation ? <Text style={styles.doctorDesig}>{item.designation}</Text> : null}
            <Text style={styles.clinicName}>🏥 {item.clinicName}</Text>
            <Text style={styles.address} numberOfLines={1}>📍 {item.address}</Text>
          </View>
        </View>

        {/* Date & Time */}
        <View style={styles.dateTimeRow}>
          <View style={styles.dateBox}>
            <Text style={styles.dateLabel}>📅 Date</Text>
            <Text style={styles.dateValue}>{item.date}</Text>
          </View>
          <View style={styles.dateBox}>
            <Text style={styles.dateLabel}>⏰ Time</Text>
            <Text style={styles.dateValue}>{item.time}</Text>
          </View>
        </View>

        {item.notes ? <Text style={styles.notes}>📝 {item.notes}</Text> : null}

        {/* Actions — only for today & upcoming */}
        {canAct && (
          <View style={styles.actionRow}>
            <TouchableOpacity
              style={styles.directionBtn}
              onPress={() => Alert.alert('Get Directions', `📍 ${item.address}`)}
            >
              <Text style={styles.directionBtnText}>🗺️ Directions</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.rescheduleBtn}
              onPress={() => navigation.navigate('CreateAppointment', { appointment: item, mode: 'reschedule' })}
            >
              <Text style={styles.rescheduleBtnText}>🔄 Reschedule</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.cancelBtn} onPress={() => handleCancel(item)}>
              <Text style={styles.cancelBtnText}>✕</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>
    );
  };

  return (
    <View style={styles.container}>

      {/* Tabs */}
      <View style={styles.tabRow}>
        {TABS.map(t => (
          <TouchableOpacity
            key={t.key}
            style={[styles.tab, tab === t.key && styles.tabActive]}
            onPress={() => setTab(t.key)}
          >
            <Text style={[styles.tabText, tab === t.key && styles.tabTextActive]}>
              {t.label}
            </Text>
            {counts[t.key] > 0 && (
              <View style={[styles.tabBadge, tab === t.key && styles.tabBadgeActive]}>
                <Text style={[styles.tabBadgeText, tab === t.key && styles.tabBadgeTextActive]}>
                  {counts[t.key]}
                </Text>
              </View>
            )}
          </TouchableOpacity>
        ))}
      </View>

      {loading ? (
        <ActivityIndicator style={styles.center} size="large" color="#1565C0" />
      ) : filtered.length === 0 ? (
        <View style={styles.emptyState}>
          <Text style={styles.emptyIcon}>📅</Text>
          <Text style={styles.emptyTitle}>No {tab} appointments</Text>
          <Text style={styles.emptySubtitle}>
            {tab === 'upcoming' ? 'Book a new appointment below' : `No ${tab} appointments found`}
          </Text>
        </View>
      ) : (
        <FlatList
          data={filtered}
          keyExtractor={item => item.id}
          renderItem={renderItem}
          contentContainerStyle={{ padding: 16, paddingBottom: 100 }}
          showsVerticalScrollIndicator={false}
        />
      )}

      {/* FAB */}
      <TouchableOpacity
        style={styles.fab}
        onPress={() => navigation.navigate('CreateAppointment', { mode: 'create' })}
      >
        <Text style={styles.fabText}>+ New Appointment</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container:          { flex: 1, backgroundColor: '#faffff' },
  center:             { flex: 1, justifyContent: 'center', alignItems: 'center' },
  tabRow:             { flexDirection: 'row', backgroundColor: '#fff', paddingHorizontal: 12, paddingVertical: 10, gap: 8, elevation: 2 },
  tab:                { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 4, paddingVertical: 8, borderRadius: 20, backgroundColor: '#faffff' },
  tabActive:          { backgroundColor: '#1565C0' },
  tabText:            { fontSize: 12, color: '#666', fontWeight: '600' },
  tabTextActive:      { color: '#fff' },
  tabBadge:           { backgroundColor: '#ddd', borderRadius: 10, paddingHorizontal: 6, paddingVertical: 1 },
  tabBadgeActive:     { backgroundColor: 'rgba(255,255,255,0.3)' },
  tabBadgeText:       { fontSize: 10, color: '#555', fontWeight: '700' },
  tabBadgeTextActive: { color: '#fff' },
  card:               { backgroundColor: '#fff', borderRadius: 16, padding: 16, marginBottom: 14, elevation: 3, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.08, shadowRadius: 8 },
  cardToday:          { borderWidth: 2, borderColor: '#1565C0' },
  todayBanner:        { backgroundColor: '#1565C0', borderRadius: 8, paddingHorizontal: 10, paddingVertical: 4, alignSelf: 'flex-start', marginBottom: 10 },
  todayBannerText:    { color: '#fff', fontSize: 10, fontWeight: '700', letterSpacing: 0.5 },
  cardHeader:         { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  typeRow:            { flexDirection: 'row', alignItems: 'center', gap: 6 },
  typeIcon:           { fontSize: 20 },
  typeName:           { fontSize: 16, fontWeight: '700', color: '#1a1a1a' },
  statusBadge:        { paddingHorizontal: 10, paddingVertical: 3, borderRadius: 12 },
  statusText:         { fontSize: 10, fontWeight: '700' },
  doctorRow:          { flexDirection: 'row', gap: 12, marginBottom: 12, backgroundColor: '#f8f9fa', borderRadius: 12, padding: 12 },
  doctorAvatar:       { width: 46, height: 46, borderRadius: 23, backgroundColor: '#7B1FA2', justifyContent: 'center', alignItems: 'center' },
  doctorAvatarText:   { color: '#fff', fontWeight: '700', fontSize: 15 },
  doctorDetails:      { flex: 1 },
  doctorName:         { fontSize: 14, fontWeight: '700', color: '#1a1a1a' },
  doctorDesig:        { fontSize: 12, color: '#7B1FA2', fontWeight: '600', marginTop: 1 },
  clinicName:         { fontSize: 12, color: '#555', marginTop: 3 },
  address:            { fontSize: 11, color: '#888', marginTop: 2 },
  dateTimeRow:        { flexDirection: 'row', gap: 10, marginBottom: 10 },
  dateBox:            { flex: 1, backgroundColor: '#f8f9fa', borderRadius: 10, padding: 10, alignItems: 'center' },
  dateLabel:          { fontSize: 11, color: '#888', marginBottom: 2 },
  dateValue:          { fontSize: 14, fontWeight: '700', color: '#1565C0' },
  notes:              { fontSize: 12, color: '#666', fontStyle: 'italic', marginBottom: 10 },
  actionRow:          { flexDirection: 'row', gap: 8, marginTop: 4 },
  directionBtn:       { flex: 1.2, backgroundColor: '#E3F2FD', borderRadius: 10, padding: 10, alignItems: 'center' },
  directionBtnText:   { color: '#1565C0', fontSize: 12, fontWeight: '700' },
  rescheduleBtn:      { flex: 1.2, backgroundColor: '#FFF3E0', borderRadius: 10, padding: 10, alignItems: 'center' },
  rescheduleBtnText:  { color: '#E65100', fontSize: 12, fontWeight: '700' },
  cancelBtn:          { width: 42, backgroundColor: '#FFEBEE', borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  cancelBtnText:      { color: '#C62828', fontSize: 16, fontWeight: '700' },
  emptyState:         { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 40 },
  emptyIcon:          { fontSize: 56, marginBottom: 16 },
  emptyTitle:         { fontSize: 18, fontWeight: 'bold', color: '#333', marginBottom: 8 },
  emptySubtitle:      { fontSize: 13, color: '#888', textAlign: 'center' },
  fab:                { position: 'absolute', bottom: 24, left: 24, right: 24, backgroundColor: '#1565C0', borderRadius: 30, padding: 16, alignItems: 'center', elevation: 6 },
  fabText:            { color: '#fff', fontSize: 15, fontWeight: '700' },
});
