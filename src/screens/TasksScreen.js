import React, { useState, useCallback } from 'react';
import {
  View, Text, FlatList, TouchableOpacity, StyleSheet,
  Alert, ActivityIndicator, Modal,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import {
  getVitalsHistory, getCustomTasks,
  updateTaskStatus, deleteCustomTask, saveTaskCompletion,
} from '../services/firebaseService';

const CATEGORY_ICONS = {
  'Physiotherapy':  '🏃', 'Nutrition':      '🥗', 'Mental Health': '🧠',
  'Cardiology':     '❤️', 'General Health': '🩺', 'Fitness':       '💪',
  'Medication':     '💊', 'Sleep':          '😴', 'Hydration':     '💧',
  'Other':          '📋',
};

const SCORE_BAND_CONFIG = {
  'Low Risk':    { color: '#2E7D32', bg: '#E8F5E9', icon: '🟢' },
  'Medium Risk': { color: '#E65100', bg: '#FFF3E0', icon: '🟡' },
  'High Risk':   { color: '#C62828', bg: '#FFEBEE', icon: '🔴' },
};

const PRIORITY_BORDER = {
  high:   '#EF9A9A',
  medium: '#FFCC80',
  low:    '#A5D6A7',
};

const STATUS_CONFIG = {
  pending:   { label: 'Pending',   color: '#FB8C00', bg: '#FFF3E0', icon: '⏳' },
  completed: { label: 'Completed', color: '#2E7D32', bg: '#E8F5E9', icon: '✅' },
  overdue:   { label: 'Overdue',   color: '#C62828', bg: '#FFEBEE', icon: '⚠️' },
};

const today = new Date().toISOString().split('T')[0];

export default function TasksScreen({ navigation, employee }) {
  const [tab,         setTab]         = useState('pending');
  const [tasks,       setTasks]       = useState([]);
  const [loading,     setLoading]     = useState(true);
  const [statusModal, setStatusModal] = useState(null);
  const [vitalsInfo,  setVitalsInfo]  = useState(null);

  useFocusEffect(useCallback(() => { loadTasks(); }, []));

  const loadTasks = async () => {
    setLoading(true);
    try {
      const history = await getVitalsHistory(employee.employeeId);
      let vitalsTaskList = [];

      if (history.length > 0) {
        const latest = history[0];
        setVitalsInfo({ score: latest.score, scoreBand: latest.scoreBand });

        vitalsTaskList = (latest.tasks || []).map(t => ({
          id:        `vitals_${latest.id}_${t.id}`,
          vitalsId:  latest.id,
          taskId:    t.id,
          title:     t.title,
          details:   `Recommended for ${latest.scoreBand} — Score: ${latest.score}/100`,
          category:  'General Health',
          priority:  t.priority,
          status:    'pending',
          source:    'vitals',
          dueDate:   today,
          scoreBand: latest.scoreBand,
        }));
      }

      const custom = await getCustomTasks(employee.employeeId);

      // Auto-mark overdue for custom tasks past due date
      const allTasks = [...vitalsTaskList, ...custom].map(t => ({
        ...t,
        status: t.status === 'pending' && t.dueDate && t.dueDate < today
          ? 'overdue' : t.status,
      }));

      setTasks(allTasks);
    } catch (e) {
      Alert.alert('Error', e.message);
    } finally {
      setLoading(false);
    }
  };

  const openStatusModal = task => {
    setStatusModal({ taskId: task.id, current: task.status, source: task.source, vitalsId: task.vitalsId, taskId2: task.taskId });
  };

  const handleStatusChange = async (newStatus) => {
    const { taskId, source, vitalsId, taskId2 } = statusModal;
    try {
      if (source === 'vitals') {
        // Save vitals task completion to Firestore
        await saveTaskCompletion(employee.employeeId, vitalsId, taskId2, newStatus === 'completed');
      } else {
        await updateTaskStatus(taskId, newStatus);
      }
      setTasks(prev => prev.map(t => t.id === taskId ? { ...t, status: newStatus } : t));
    } catch (e) {
      Alert.alert('Error', e.message);
    } finally {
      setStatusModal(null);
    }
  };

  const handleDelete = task => {
    if (task.source === 'vitals') {
      return Alert.alert('Info', 'Vitals-based tasks cannot be deleted. You can mark them as completed.');
    }
    Alert.alert('Delete Task', `Delete "${task.title}"?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete', style: 'destructive',
        onPress: async () => {
          await deleteCustomTask(task.id);
          setTasks(prev => prev.filter(t => t.id !== task.id));
        },
      },
    ]);
  };

  const filtered = tasks.filter(t => {
    if (tab === 'pending')   return t.status === 'pending';
    if (tab === 'completed') return t.status === 'completed';
    if (tab === 'overdue')   return t.status === 'overdue';
    return true;
  });

  const counts = {
    pending:   tasks.filter(t => t.status === 'pending').length,
    completed: tasks.filter(t => t.status === 'completed').length,
    overdue:   tasks.filter(t => t.status === 'overdue').length,
  };

  const renderTask = ({ item }) => {
    const status   = STATUS_CONFIG[item.status] || STATUS_CONFIG.pending;
    const icon     = CATEGORY_ICONS[item.category] || '📋';
    const border   = PRIORITY_BORDER[item.priority] || PRIORITY_BORDER.low;
    const bandCfg  = SCORE_BAND_CONFIG[item.scoreBand];
    const isVitals = item.source === 'vitals';

    return (
      <View style={[styles.card, { borderLeftColor: border, borderLeftWidth: 4 }]}>

        {/* Vitals Score Band Tag */}
        {isVitals && bandCfg && (
          <View style={[styles.bandTag, { backgroundColor: bandCfg.bg }]}>
            <Text style={[styles.bandTagText, { color: bandCfg.color }]}>
              {bandCfg.icon} {item.scoreBand} · Score {vitalsInfo?.score}/100
            </Text>
          </View>
        )}

        <View style={styles.cardTop}>
          <View style={[styles.iconWrap, isVitals && { backgroundColor: '#F3E5F5' }]}>
            <Text style={styles.categoryIcon}>{isVitals ? '🩺' : icon}</Text>
          </View>
          <View style={styles.cardInfo}>
            <Text style={styles.taskTitle}>{item.title}</Text>
            <Text style={styles.taskDetails} numberOfLines={2}>{item.details}</Text>
            <View style={styles.metaRow}>
              {item.priority && (
                <View style={[styles.priorityBadge, {
                  backgroundColor: item.priority === 'high' ? '#FFEBEE' : item.priority === 'medium' ? '#FFF3E0' : '#E8F5E9'
                }]}>
                  <Text style={[styles.priorityText, {
                    color: item.priority === 'high' ? '#C62828' : item.priority === 'medium' ? '#E65100' : '#2E7D32'
                  }]}>
                    {item.priority.toUpperCase()}
                  </Text>
                </View>
              )}
              {!isVitals && item.category && (
                <View style={styles.categoryBadge}>
                  <Text style={styles.categoryText}>{item.category}</Text>
                </View>
              )}
              {item.dueDate && (
                <Text style={[styles.dueDate, item.status === 'overdue' && { color: '#C62828' }]}>
                  📅 {item.dueDate}
                </Text>
              )}
            </View>
          </View>
        </View>

        {/* Action Row */}
        <View style={styles.actionRow}>
          <TouchableOpacity
            style={[styles.statusBtn, { backgroundColor: status.bg }]}
            onPress={() => openStatusModal(item)}
          >
            <Text style={[styles.statusBtnText, { color: status.color }]}>
              {status.icon} {status.label} ▾
            </Text>
          </TouchableOpacity>
          {!isVitals && (
            <TouchableOpacity style={styles.deleteBtn} onPress={() => handleDelete(item)}>
              <Text style={styles.deleteBtnText}>🗑️</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>
    );
  };

  return (
    <View style={styles.container}>

      {/* Vitals Score Banner */}
      {vitalsInfo && (
        <View style={[styles.scoreBanner, { backgroundColor: SCORE_BAND_CONFIG[vitalsInfo.scoreBand]?.bg || '#E3F2FD' }]}>
          <Text style={[styles.scoreBannerText, { color: SCORE_BAND_CONFIG[vitalsInfo.scoreBand]?.color || '#1565C0' }]}>
            {SCORE_BAND_CONFIG[vitalsInfo.scoreBand]?.icon} Latest Vitals Score: {vitalsInfo.score}/100 · {vitalsInfo.scoreBand}
          </Text>
        </View>
      )}

      {/* Summary Tabs */}
      <View style={styles.summaryRow}>
        {Object.entries(STATUS_CONFIG).map(([key, cfg]) => (
          <TouchableOpacity
            key={key}
            style={[styles.summaryCard, tab === key && styles.summaryCardActive]}
            onPress={() => setTab(key)}
          >
            <Text style={styles.summaryIcon}>{cfg.icon}</Text>
            <Text style={[styles.summaryCount, { color: cfg.color }]}>{counts[key]}</Text>
            <Text style={styles.summaryLabel}>{cfg.label}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {loading ? (
        <ActivityIndicator style={styles.center} size="large" color="#1565C0" />
      ) : filtered.length === 0 ? (
        <View style={styles.emptyState}>
          <Text style={styles.emptyIcon}>{STATUS_CONFIG[tab].icon}</Text>
          <Text style={styles.emptyTitle}>No {tab} tasks</Text>
          <Text style={styles.emptySubtitle}>
            {tab === 'pending' ? 'All done! Add a new task below.' : `No ${tab} tasks found.`}
          </Text>
        </View>
      ) : (
        <FlatList
          data={filtered}
          keyExtractor={item => item.id}
          renderItem={renderTask}
          contentContainerStyle={{ padding: 16, paddingBottom: 100 }}
          showsVerticalScrollIndicator={false}
        />
      )}

      {/* FAB */}
      <TouchableOpacity style={styles.fab} onPress={() => navigation.navigate('CreateTask')}>
        <Text style={styles.fabText}>+ New Task</Text>
      </TouchableOpacity>

      {/* Status Modal */}
      <Modal visible={!!statusModal} transparent animationType="slide">
        <TouchableOpacity style={styles.modalOverlay} onPress={() => setStatusModal(null)}>
          <View style={styles.modalSheet}>
            <Text style={styles.modalTitle}>Update Status</Text>
            {Object.entries(STATUS_CONFIG).map(([key, cfg]) => (
              <TouchableOpacity
                key={key}
                style={[styles.modalOption, statusModal?.current === key && styles.modalOptionActive]}
                onPress={() => handleStatusChange(key)}
              >
                <Text style={styles.modalOptionIcon}>{cfg.icon}</Text>
                <Text style={[styles.modalOptionText, { color: cfg.color }]}>{cfg.label}</Text>
                {statusModal?.current === key && <Text style={styles.checkMark}>✓</Text>}
              </TouchableOpacity>
            ))}
          </View>
        </TouchableOpacity>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container:          { flex: 1, backgroundColor: '#faffff' },
  center:             { flex: 1, justifyContent: 'center', alignItems: 'center' },
  scoreBanner:        { padding: 12, alignItems: 'center' },
  scoreBannerText:    { fontSize: 13, fontWeight: '700' },
  summaryRow:         { flexDirection: 'row', padding: 12, gap: 10, backgroundColor: '#fff', elevation: 2 },
  summaryCard:        { flex: 1, alignItems: 'center', padding: 12, borderRadius: 12, backgroundColor: '#f8f9fa', borderWidth: 1.5, borderColor: 'transparent' },
  summaryCardActive:  { borderColor: '#1565C0', backgroundColor: '#E3F2FD' },
  summaryIcon:        { fontSize: 22, marginBottom: 4 },
  summaryCount:       { fontSize: 22, fontWeight: '800' },
  summaryLabel:       { fontSize: 11, color: '#888', fontWeight: '600', marginTop: 2 },
  card:               { backgroundColor: '#fff', borderRadius: 14, padding: 14, marginBottom: 12, elevation: 3, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.07, shadowRadius: 6 },
  bandTag:            { borderRadius: 8, paddingHorizontal: 10, paddingVertical: 4, alignSelf: 'flex-start', marginBottom: 10 },
  bandTagText:        { fontSize: 11, fontWeight: '700' },
  cardTop:            { flexDirection: 'row', gap: 12, marginBottom: 12 },
  iconWrap:           { width: 48, height: 48, borderRadius: 14, backgroundColor: '#f0f4f8', justifyContent: 'center', alignItems: 'center' },
  categoryIcon:       { fontSize: 24 },
  cardInfo:           { flex: 1 },
  taskTitle:          { fontSize: 15, fontWeight: '700', color: '#1a1a1a', marginBottom: 3 },
  taskDetails:        { fontSize: 12, color: '#666', lineHeight: 17, marginBottom: 8 },
  metaRow:            { flexDirection: 'row', flexWrap: 'wrap', gap: 6, alignItems: 'center' },
  priorityBadge:      { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 8 },
  priorityText:       { fontSize: 10, fontWeight: '700' },
  categoryBadge:      { backgroundColor: '#E3F2FD', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 8 },
  categoryText:       { fontSize: 10, color: '#1565C0', fontWeight: '600' },
  dueDate:            { fontSize: 11, color: '#888' },
  actionRow:          { flexDirection: 'row', gap: 8 },
  statusBtn:          { flex: 1, borderRadius: 10, paddingVertical: 10, alignItems: 'center', justifyContent: 'center' },
  statusBtnText:      { fontSize: 13, fontWeight: '700' },
  deleteBtn:          { width: 42, backgroundColor: '#FFEBEE', borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  deleteBtnText:      { fontSize: 18 },
  emptyState:         { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 40 },
  emptyIcon:          { fontSize: 56, marginBottom: 16 },
  emptyTitle:         { fontSize: 18, fontWeight: 'bold', color: '#333', marginBottom: 8 },
  emptySubtitle:      { fontSize: 13, color: '#888', textAlign: 'center' },
  fab:                { position: 'absolute', bottom: 24, left: 24, right: 24, backgroundColor: '#1565C0', borderRadius: 30, padding: 16, alignItems: 'center', elevation: 6 },
  fabText:            { color: '#fff', fontSize: 15, fontWeight: '700' },
  modalOverlay:       { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)', justifyContent: 'flex-end' },
  modalSheet:         { backgroundColor: '#fff', borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 24, paddingBottom: 40 },
  modalTitle:         { fontSize: 16, fontWeight: '700', color: '#1a1a1a', marginBottom: 16, textAlign: 'center' },
  modalOption:        { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, borderRadius: 12, marginBottom: 8, backgroundColor: '#f8f9fa' },
  modalOptionActive:  { backgroundColor: '#E3F2FD' },
  modalOptionIcon:    { fontSize: 22 },
  modalOptionText:    { fontSize: 15, fontWeight: '600', flex: 1 },
  checkMark:          { fontSize: 18, color: '#1565C0', fontWeight: '700' },
});
