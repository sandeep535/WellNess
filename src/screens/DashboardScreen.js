import React, { useEffect, useState, useCallback } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity,
  StyleSheet, Alert,
} from 'react-native';
import { getVitalsHistory, getAppointments, getCustomTasks } from '../services/firebaseService';
import { getScoreBand } from '../config/scoreConfig';
import ScoreCard from '../components/ScoreCard';
import DashboardSkeleton from '../components/DashboardSkeleton';
import BottomTabBar from '../components/BottomTabBar';

const TYPE_ICONS = {
  'General Physician': '🩺', 'Cardiology': '❤️', 'Dental': '🦷',
  'Eye Checkup': '👁️', 'Physiotherapy': '🏃', 'Nutrition': '🥗',
  'Mental Health': '🧠', 'Other': '📋',
};

const PRIORITY_COLOR = {
  high:   { bg: '#FFEBEE', text: '#C62828' },
  medium: { bg: '#FFF3E0', text: '#E65100' },
  low:    { bg: '#E8F5E9', text: '#2E7D32' },
};

const NEWS_TABS = [
  { key: 'news',      label: 'News',      icon: '📰' },
  { key: 'wellness',  label: 'Wellness',  icon: '🌿' },
  { key: 'therapy',   label: 'Therapy',   icon: '🧠' },
  { key: 'nutrition', label: 'Nutrition', icon: '🥗' },
];

const NEWS_ARTICLES = {
  news: [
    { id: 'n1', color: '#43A047', category: 'Health Alert',    title: 'WHO Reports Global Decline in Cardiovascular Deaths',      summary: 'New data shows a 15% reduction in cardiovascular-related deaths globally, attributed to improved early detection.', date: 'Jun 12, 2025', readTime: '3 min read' },
    { id: 'n2', color: '#FB8C00', category: 'Corporate Health', title: 'Workplace Wellness Programs Boost Productivity by 25%',    summary: 'Companies investing in employee wellness programs see a significant boost in productivity and fewer sick days.', date: 'Jun 11, 2025', readTime: '4 min read' },
    { id: 'n3', color: '#E53935', category: 'Urgent',           title: 'Rising Cases of Hypertension Among Young Adults',          summary: 'Health experts warn of a growing trend of hypertension in adults aged 25–35, linked to sedentary lifestyles.', date: 'Jun 10, 2025', readTime: '5 min read' },
  ],
  wellness: [
    { id: 'w1', color: '#43A047', category: 'Daily Habit',  title: '10 Minutes of Morning Sunlight Can Transform Your Day',    summary: 'Exposure to natural sunlight in the morning regulates your circadian rhythm and boosts serotonin levels.', date: 'Jun 12, 2025', readTime: '3 min read' },
    { id: 'w2', color: '#1565C0', category: 'Mind & Body',  title: 'The Science Behind Deep Breathing and Stress Relief',      summary: 'Diaphragmatic breathing activates the parasympathetic nervous system, reducing cortisol levels within minutes.', date: 'Jun 11, 2025', readTime: '4 min read' },
    { id: 'w3', color: '#FB8C00', category: 'Sleep Health', title: 'Why 7–9 Hours of Sleep Is Non-Negotiable for Adults',      summary: 'Chronic sleep deprivation is linked to obesity, diabetes, and cardiovascular disease.', date: 'Jun 09, 2025', readTime: '5 min read' },
  ],
  therapy: [
    { id: 't1', color: '#7B1FA2', category: 'Mental Health', title: 'Cognitive Behavioral Therapy: How It Rewires Your Brain',  summary: 'CBT is one of the most evidence-based therapies for anxiety and depression. Discover how it works.', date: 'Jun 12, 2025', readTime: '6 min read' },
    { id: 't2', color: '#43A047', category: 'Mindfulness',   title: 'Mindfulness-Based Stress Reduction: A Beginner\'s Guide', summary: 'MBSR combines meditation and yoga to help manage stress, anxiety, and chronic pain effectively.', date: 'Jun 10, 2025', readTime: '5 min read' },
    { id: 't3', color: '#FB8C00', category: 'Workplace',     title: 'How to Recognize Burnout Before It Becomes a Crisis',     summary: 'Burnout affects 77% of professionals. Learn the early warning signs and practical recovery strategies.', date: 'Jun 08, 2025', readTime: '4 min read' },
  ],
  nutrition: [
    { id: 'nu1', color: '#43A047', category: 'Superfoods', title: 'Top 5 Anti-Inflammatory Foods to Add to Your Diet Today',  summary: 'Foods like turmeric, berries, leafy greens, and fatty fish can significantly reduce inflammation markers.', date: 'Jun 12, 2025', readTime: '3 min read' },
    { id: 'nu2', color: '#FB8C00', category: 'Diet Tips',  title: 'Intermittent Fasting: Benefits, Risks and Who Should Avoid It', summary: 'IF has gained popularity for weight management — but it\'s not suitable for everyone.', date: 'Jun 11, 2025', readTime: '5 min read' },
    { id: 'nu3', color: '#E53935', category: 'Warning',    title: 'Hidden Sugar in Everyday Foods: What Labels Don\'t Tell You', summary: 'The average adult consumes 3x the recommended daily sugar intake without realizing it.', date: 'Jun 09, 2025', readTime: '4 min read' },
  ],
};

const DashboardScreen = ({ navigation, employee, onLogout }) => {
  const [latest,       setLatest]       = useState(null);
  const [appointments, setAppointments] = useState([]);
  const [tasks,        setTasks]        = useState([]);
  const [loading,      setLoading]      = useState(true);
  const [newsTab,      setNewsTab]      = useState('news');
  const [activeTab,    setActiveTab]    = useState('Home');

  const handleTabPress = tab => {
    if (tab === 'Home') return;
    navigation.navigate(tab);
  };

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [history, appts, customTasks] = await Promise.all([
        getVitalsHistory(employee.employeeId),
        getAppointments(employee.employeeId),
        getCustomTasks(employee.employeeId),
      ]);

      let allTasks = [...customTasks];
      if (history.length > 0) {
        const latest = history[0];
        setLatest(latest);
        const vitalsTasks = (latest.tasks || []).map(t => ({
          id:       `vitals_${t.id}`,
          title:    t.title,
          priority: t.priority,
          status:   'pending',
          source:   'vitals',
        }));
        allTasks = [...vitalsTasks, ...customTasks];
      }

      setAppointments(appts);
      setTasks(allTasks.filter(t => t.status === 'pending'));
    } catch (e) {
      Alert.alert('Error', e.message);
    } finally {
      setLoading(false);
    }
  }, [employee]);

  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', loadData);
    return unsubscribe;
  }, [navigation, loadData]);

  if (loading) return (
    <View style={styles.screen}>
      <DashboardSkeleton />
      <BottomTabBar active="Home" onPress={handleTabPress} />
    </View>
  );

  const band = latest ? getScoreBand(latest.score) : null;

  const today = new Date().toISOString().split('T')[0];
  const upcomingAppts = appointments
    .filter(a => a.date >= today && a.status !== 'cancelled')
    .sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));

  const previewAppts    = upcomingAppts.slice(0, 2);
  const moreAppts       = upcomingAppts.length - previewAppts.length;
  const previewTasks    = tasks.slice(0, 2);
  const moreTasks       = tasks.length - previewTasks.length;
  const activeArticles  = NEWS_ARTICLES[newsTab] || [];

  return (
    <View style={styles.screen}>
    <ScrollView style={styles.container} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.profileBtn} onPress={() => navigation.navigate('Profile')}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>
              {employee.name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)}
            </Text>
          </View>
          <View>
            <Text style={styles.greeting}>Hello, {employee.name.split(' ')[0]} 👋</Text>
            <Text style={styles.empId}>{employee.employeeId} · {employee.designation}</Text>
          </View>
        </TouchableOpacity>
        <TouchableOpacity onPress={onLogout}>
          <Text style={styles.logout}>Logout</Text>
        </TouchableOpacity>
      </View>

      {latest && band ? (
        <>
          {/* Score Circle */}
          <ScoreCard score={latest.score} band={band} />

          {/* ── Appointments Section ── */}
          <View style={styles.sectionCard}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>📅 Upcoming Appointments</Text>
              <View style={styles.sectionActions}>
                <TouchableOpacity onPress={() => navigation.navigate('CreateAppointment', { mode: 'create' })}>
                  <Text style={styles.createBtn}>+ Create</Text>
                </TouchableOpacity>
                <TouchableOpacity onPress={() => navigation.navigate('Appointments')}>
                  <Text style={styles.seeAll}>See All</Text>
                </TouchableOpacity>
              </View>
            </View>

            {previewAppts.length === 0 ? (
              <TouchableOpacity style={styles.emptyRow} onPress={() => navigation.navigate('Appointments')}>
                <Text style={styles.emptyRowText}>No upcoming appointments</Text>
                <Text style={styles.emptyRowSub}>Tap to book one →</Text>
              </TouchableOpacity>
            ) : (
              <>
                {previewAppts.map(appt => (
                  <TouchableOpacity key={appt.id} style={styles.itemRow} onPress={() => navigation.navigate('Appointments')}>
                    <View style={styles.itemIconBox}>
                      <Text style={styles.itemIcon}>{TYPE_ICONS[appt.type] || '📋'}</Text>
                    </View>
                    <View style={styles.itemInfo}>
                      <Text style={styles.itemTitle}>{appt.type}</Text>
                      <Text style={styles.itemSub}>{appt.doctorName}</Text>
                    </View>
                    <View style={styles.itemRight}>
                      <Text style={styles.itemRightTop}>{appt.date}</Text>
                      <Text style={styles.itemRightBot}>{appt.time}</Text>
                    </View>
                  </TouchableOpacity>
                ))}
                {moreAppts > 0 && (
                  <TouchableOpacity style={styles.moreRow} onPress={() => navigation.navigate('Appointments')}>
                    <Text style={styles.moreText}>+{moreAppts} more appointment{moreAppts > 1 ? 's' : ''} →</Text>
                  </TouchableOpacity>
                )}
              </>
            )}
          </View>

          {/* ── Tasks Section ── */}
          <View style={styles.sectionCard}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>✅ My Tasks</Text>
              <View style={styles.sectionActions}>
                <TouchableOpacity onPress={() => navigation.navigate('CreateTask')}>
                  <Text style={styles.createBtn}>+ Create</Text>
                </TouchableOpacity>
                <TouchableOpacity onPress={() => navigation.navigate('Tasks')}>
                  <Text style={styles.seeAll}>View More</Text>
                </TouchableOpacity>
              </View>
            </View>

            {previewTasks.length === 0 ? (
              <TouchableOpacity style={styles.emptyRow} onPress={() => navigation.navigate('Tasks')}>
                <Text style={styles.emptyRowText}>No pending tasks</Text>
                <Text style={styles.emptyRowSub}>Tap to manage tasks →</Text>
              </TouchableOpacity>
            ) : (
              <>
                {previewTasks.map(task => {
                  const pc = PRIORITY_COLOR[task.priority] || PRIORITY_COLOR.low;
                  return (
                    <TouchableOpacity key={task.id} style={styles.itemRow} onPress={() => navigation.navigate('Tasks')}>
                      <View style={[styles.itemIconBox, { backgroundColor: pc.bg }]}>
                        <Text style={styles.itemIcon}>{task.source === 'vitals' ? '🩺' : '📋'}</Text>
                      </View>
                      <View style={styles.itemInfo}>
                        <Text style={styles.itemTitle} numberOfLines={1}>{task.title}</Text>
                        <Text style={styles.itemSub}>{task.source === 'vitals' ? 'Vitals-based' : 'Custom task'}</Text>
                      </View>
                      <View style={[styles.priorityBadge, { backgroundColor: pc.bg }]}>
                        <Text style={[styles.priorityText, { color: pc.text }]}>
                          {task.priority?.toUpperCase()}
                        </Text>
                      </View>
                    </TouchableOpacity>
                  );
                })}
                {moreTasks > 0 && (
                  <TouchableOpacity style={styles.moreRow} onPress={() => navigation.navigate('Tasks')}>
                    <Text style={styles.moreText}>+{moreTasks} more task{moreTasks > 1 ? 's' : ''} →</Text>
                  </TouchableOpacity>
                )}
              </>
            )}
          </View>

          {/* ── Health & Wellness Inline ── */}
          <View style={styles.sectionCard}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>📰 Health & Wellness</Text>
            </View>

            {/* News Tabs */}
            <View style={styles.newsTabRow}>
              {NEWS_TABS.map(t => (
                <TouchableOpacity
                  key={t.key}
                  style={[styles.newsTab, newsTab === t.key && styles.newsTabActive]}
                  onPress={() => setNewsTab(t.key)}
                >
                  <Text style={styles.newsTabIcon}>{t.icon}</Text>
                  <Text style={[styles.newsTabLabel, newsTab === t.key && styles.newsTabLabelActive]}>
                    {t.label}
                  </Text>
                  {newsTab === t.key && <View style={styles.newsTabIndicator} />}
                </TouchableOpacity>
              ))}
            </View>

            {/* Articles preview — first 2 */}
            {activeArticles.slice(0, 2).map(article => (
              <View key={article.id} style={styles.articleCard}>
                <View style={[styles.articleBar, { backgroundColor: article.color }]} />
                <View style={styles.articleContent}>
                  <Text style={[styles.articleCategory, { color: article.color }]}>{article.category}</Text>
                  <Text style={styles.articleTitle} numberOfLines={2}>{article.title}</Text>
                  <Text style={styles.articleSummary} numberOfLines={2}>{article.summary}</Text>
                  <View style={styles.articleFooter}>
                    <Text style={styles.articleMeta}>{article.date}</Text>
                    <View style={[styles.readBadge, { backgroundColor: article.color + '20' }]}>
                      <Text style={[styles.readTime, { color: article.color }]}>📖 {article.readTime}</Text>
                    </View>
                  </View>
                </View>
              </View>
            ))}
          </View>

        </>
      ) : (
        <View style={styles.emptyState}>
          <Text style={styles.emptyIcon}>🏥</Text>
          <Text style={styles.emptyTitle}>No vitals recorded yet</Text>
          <Text style={styles.emptySubtitle}>Capture your first vitals to see your wellness score</Text>
          <TouchableOpacity style={styles.captureBtn} onPress={() => navigation.navigate('Vitals')}>
            <Text style={styles.captureBtnText}>📊 Capture Vitals</Text>
          </TouchableOpacity>
        </View>
      )}
    </ScrollView>
    <BottomTabBar active={activeTab} onPress={handleTabPress} />
    </View>
  );
};

const styles = StyleSheet.create({
  screen:        { flex: 1, backgroundColor: '#faffff' },
  container:     { flex: 1, backgroundColor: '#faffff' },
  content:       { padding: 16, paddingBottom: 100 },
  // Header
  header:        { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 },
  profileBtn:    { flexDirection: 'row', alignItems: 'center', gap: 10 },
  avatar:        { width: 44, height: 44, borderRadius: 22, backgroundColor: '#1565C0', justifyContent: 'center', alignItems: 'center' },
  avatarText:    { color: '#fff', fontWeight: 'bold', fontSize: 15 },
  greeting:      { fontSize: 16, fontWeight: 'bold', color: '#1565C0' },
  empId:         { fontSize: 11, color: '#888', marginTop: 1 },
  logout:        { color: '#E53935', fontWeight: '600' },

  // Section Cards
  sectionCard:   { backgroundColor: '#fff', borderRadius: 16, padding: 16, marginBottom: 14, elevation: 2 },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  sectionTitle:  { fontSize: 15, fontWeight: '700', color: '#1a1a1a' },
  sectionActions:{ flexDirection: 'row', gap: 12, alignItems: 'center' },
  createBtn:     { fontSize: 13, color: '#2E7D32', fontWeight: '700' },
  seeAll:        { fontSize: 13, color: '#1565C0', fontWeight: '600' },

  // Item Rows (shared for appts + tasks)
  itemRow:       { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 10, borderTopWidth: 1, borderTopColor: '#f0f4f8' },
  itemIconBox:   { width: 42, height: 42, borderRadius: 12, backgroundColor: '#E3F2FD', justifyContent: 'center', alignItems: 'center' },
  itemIcon:      { fontSize: 20 },
  itemInfo:      { flex: 1 },
  itemTitle:     { fontSize: 14, fontWeight: '700', color: '#1a1a1a' },
  itemSub:       { fontSize: 12, color: '#666', marginTop: 2 },
  itemRight:     { alignItems: 'flex-end' },
  itemRightTop:  { fontSize: 12, fontWeight: '700', color: '#1565C0' },
  itemRightBot:  { fontSize: 11, color: '#888', marginTop: 2 },

  priorityBadge: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8 },
  priorityText:  { fontSize: 10, fontWeight: '700' },

  moreRow:       { paddingTop: 10, alignItems: 'center', borderTopWidth: 1, borderTopColor: '#f0f4f8' },
  moreText:      { color: '#1565C0', fontWeight: '700', fontSize: 13 },

  emptyRow:      { paddingVertical: 16, alignItems: 'center' },
  emptyRowText:  { fontSize: 14, color: '#888' },
  emptyRowSub:   { fontSize: 12, color: '#1565C0', marginTop: 4, fontWeight: '600' },

  // News Tabs
  newsTabRow:        { flexDirection: 'row', marginBottom: 12, borderBottomWidth: 1, borderBottomColor: '#f0f4f8' },
  newsTab:           { flex: 1, alignItems: 'center', paddingVertical: 8, position: 'relative' },
  newsTabActive:     { },
  newsTabIcon:       { fontSize: 16, marginBottom: 2 },
  newsTabLabel:      { fontSize: 10, color: '#888', fontWeight: '600' },
  newsTabLabelActive:{ color: '#1565C0', fontWeight: '800' },
  newsTabIndicator:  { position: 'absolute', bottom: 0, left: 8, right: 8, height: 2, backgroundColor: '#1565C0', borderRadius: 2 },

  // Article Cards
  articleCard:    { flexDirection: 'row', backgroundColor: '#f8f9fa', borderRadius: 12, marginBottom: 10, overflow: 'hidden' },
  articleBar:     { width: 4 },
  articleContent: { flex: 1, padding: 12 },
  articleCategory:{ fontSize: 10, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 4 },
  articleTitle:   { fontSize: 13, fontWeight: '700', color: '#1a1a1a', lineHeight: 18, marginBottom: 4 },
  articleSummary: { fontSize: 11, color: '#666', lineHeight: 16, marginBottom: 8 },
  articleFooter:  { flexDirection: 'row', alignItems: 'center', gap: 10 },
  articleMeta:    { fontSize: 10, color: '#aaa' },
  readBadge:      { paddingHorizontal: 7, paddingVertical: 2, borderRadius: 8 },
  readTime:       { fontSize: 10, fontWeight: '700' },

  // Empty State
  emptyState:    { marginTop: 60, alignItems: 'center', padding: 24, backgroundColor: '#fff', borderRadius: 16, elevation: 2 },
  emptyIcon:     { fontSize: 48, marginBottom: 12 },
  emptyTitle:    { fontSize: 18, fontWeight: 'bold', color: '#333', marginBottom: 8 },
  emptySubtitle: { fontSize: 13, color: '#888', textAlign: 'center', marginBottom: 20 },
  captureBtn:    { backgroundColor: '#1565C0', borderRadius: 12, paddingVertical: 12, paddingHorizontal: 32 },
  captureBtnText:{ color: '#fff', fontWeight: '700', fontSize: 14 },
});

export default DashboardScreen;
