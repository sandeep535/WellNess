import React, { useState } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity,
  StyleSheet, FlatList,
} from 'react-native';

const TABS = [
  { key: 'news',      label: 'News',      icon: '📰' },
  { key: 'wellness',  label: 'Wellness',  icon: '🌿' },
  { key: 'therapy',   label: 'Therapy',   icon: '🧠' },
  { key: 'nutrition', label: 'Nutrition', icon: '🥗' },
];

const ARTICLES = {
  news: [
    {
      id: 'n1',
      color:    '#43A047',
      dot:      '🟢',
      category: 'Health Alert',
      title:    'WHO Reports Global Decline in Cardiovascular Deaths',
      summary:  'New data from the World Health Organization shows a 15% reduction in cardiovascular-related deaths globally, attributed to improved early detection and lifestyle changes.',
      date:     'Jun 12, 2025',
      time:     '09:30 AM',
      readTime: '3 min read',
    },
    {
      id: 'n2',
      color:    '#FB8C00',
      dot:      '🟡',
      category: 'Corporate Health',
      title:    'Workplace Wellness Programs Boost Productivity by 25%',
      summary:  'A new study reveals that companies investing in employee wellness programs see a significant boost in productivity and a reduction in sick days taken annually.',
      date:     'Jun 11, 2025',
      time:     '11:00 AM',
      readTime: '4 min read',
    },
    {
      id: 'n3',
      color:    '#E53935',
      dot:      '🔴',
      category: 'Urgent',
      title:    'Rising Cases of Hypertension Among Young Adults',
      summary:  'Health experts warn of a growing trend of hypertension in adults aged 25–35, linked to sedentary lifestyles, high-stress jobs, and poor dietary habits.',
      date:     'Jun 10, 2025',
      time:     '02:15 PM',
      readTime: '5 min read',
    },
  ],
  wellness: [
    {
      id: 'w1',
      color:    '#43A047',
      dot:      '🟢',
      category: 'Daily Habit',
      title:    '10 Minutes of Morning Sunlight Can Transform Your Day',
      summary:  'Exposure to natural sunlight in the morning regulates your circadian rhythm, boosts serotonin levels, and improves sleep quality at night.',
      date:     'Jun 12, 2025',
      time:     '07:00 AM',
      readTime: '3 min read',
    },
    {
      id: 'w2',
      color:    '#1565C0',
      dot:      '🔵',
      category: 'Mind & Body',
      title:    'The Science Behind Deep Breathing and Stress Relief',
      summary:  'Diaphragmatic breathing activates the parasympathetic nervous system, reducing cortisol levels and promoting a state of calm within minutes.',
      date:     'Jun 11, 2025',
      time:     '10:45 AM',
      readTime: '4 min read',
    },
    {
      id: 'w3',
      color:    '#FB8C00',
      dot:      '🟡',
      category: 'Sleep Health',
      title:    'Why 7–9 Hours of Sleep Is Non-Negotiable for Adults',
      summary:  'Chronic sleep deprivation is linked to obesity, diabetes, and cardiovascular disease. Learn how to build a consistent sleep routine for better health.',
      date:     'Jun 09, 2025',
      time:     '08:30 PM',
      readTime: '5 min read',
    },
  ],
  therapy: [
    {
      id: 't1',
      color:    '#7B1FA2',
      dot:      '🟣',
      category: 'Mental Health',
      title:    'Cognitive Behavioral Therapy: How It Rewires Your Brain',
      summary:  'CBT is one of the most evidence-based therapies for anxiety and depression. Discover how changing thought patterns can lead to lasting emotional change.',
      date:     'Jun 12, 2025',
      time:     '01:00 PM',
      readTime: '6 min read',
    },
    {
      id: 't2',
      color:    '#43A047',
      dot:      '🟢',
      category: 'Mindfulness',
      title:    'Mindfulness-Based Stress Reduction: A Beginner\'s Guide',
      summary:  'MBSR combines meditation and yoga to help individuals manage stress, anxiety, and chronic pain. Studies show 8 weeks of practice yields measurable brain changes.',
      date:     'Jun 10, 2025',
      time:     '03:30 PM',
      readTime: '5 min read',
    },
    {
      id: 't3',
      color:    '#FB8C00',
      dot:      '🟡',
      category: 'Workplace',
      title:    'How to Recognize Burnout Before It Becomes a Crisis',
      summary:  'Burnout affects 77% of professionals at some point. Learn the early warning signs and practical strategies to recover and prevent recurrence.',
      date:     'Jun 08, 2025',
      time:     '11:15 AM',
      readTime: '4 min read',
    },
  ],
  nutrition: [
    {
      id: 'nu1',
      color:    '#43A047',
      dot:      '🟢',
      category: 'Superfoods',
      title:    'Top 5 Anti-Inflammatory Foods to Add to Your Diet Today',
      summary:  'Chronic inflammation is the root cause of many diseases. Foods like turmeric, berries, leafy greens, and fatty fish can significantly reduce inflammation markers.',
      date:     'Jun 12, 2025',
      time:     '08:00 AM',
      readTime: '3 min read',
    },
    {
      id: 'nu2',
      color:    '#FB8C00',
      dot:      '🟡',
      category: 'Diet Tips',
      title:    'Intermittent Fasting: Benefits, Risks and Who Should Avoid It',
      summary:  'IF has gained popularity for weight management and metabolic health. However, it\'s not suitable for everyone — here\'s what you need to know before starting.',
      date:     'Jun 11, 2025',
      time:     '12:00 PM',
      readTime: '5 min read',
    },
    {
      id: 'nu3',
      color:    '#E53935',
      dot:      '🔴',
      category: 'Warning',
      title:    'Hidden Sugar in Everyday Foods: What Labels Don\'t Tell You',
      summary:  'The average adult consumes 3x the recommended daily sugar intake without realizing it. Learn how to read food labels and identify hidden sugars.',
      date:     'Jun 09, 2025',
      time:     '04:00 PM',
      readTime: '4 min read',
    },
  ],
};

export default function WellnessNewsScreen() {
  const [activeTab, setActiveTab] = useState('news');

  const renderArticle = ({ item, index }) => (
    <TouchableOpacity style={styles.card} activeOpacity={0.85}>
      {/* Left color bar */}
      <View style={[styles.colorBar, { backgroundColor: item.color }]} />

      {/* Content */}
      <View style={styles.cardContent}>
        {/* Category + dot */}
        <View style={styles.categoryRow}>
          <Text style={styles.dot}>{item.dot}</Text>
          <Text style={[styles.category, { color: item.color }]}>{item.category}</Text>
        </View>

        {/* Title */}
        <Text style={styles.title}>{item.title}</Text>

        {/* Summary */}
        <Text style={styles.summary} numberOfLines={2}>{item.summary}</Text>

        {/* Footer */}
        <View style={styles.footer}>
          <Text style={styles.date}>📅 {item.date}</Text>
          <Text style={styles.time}>⏰ {item.time}</Text>
          <View style={[styles.readBadge, { backgroundColor: item.color + '20' }]}>
            <Text style={[styles.readTime, { color: item.color }]}>📖 {item.readTime}</Text>
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>

      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Health & Wellness</Text>
        <Text style={styles.headerSubtitle}>Stay informed, stay healthy</Text>
      </View>

      {/* Tabs */}
      <View style={styles.tabRow}>
        {TABS.map(tab => (
          <TouchableOpacity
            key={tab.key}
            style={[styles.tab, activeTab === tab.key && styles.tabActive]}
            onPress={() => setActiveTab(tab.key)}
          >
            <Text style={styles.tabIcon}>{tab.icon}</Text>
            <Text style={[styles.tabLabel, activeTab === tab.key && styles.tabLabelActive]}>
              {tab.label}
            </Text>
            {activeTab === tab.key && <View style={styles.tabIndicator} />}
          </TouchableOpacity>
        ))}
      </View>

      {/* Articles */}
      <FlatList
        key={activeTab}
        data={ARTICLES[activeTab]}
        keyExtractor={item => item.id}
        renderItem={renderArticle}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={
          <Text style={styles.sectionHeader}>
            {TABS.find(t => t.key === activeTab)?.icon}{' '}
            {TABS.find(t => t.key === activeTab)?.label} Articles
          </Text>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container:       { flex: 1, backgroundColor: '#faffff' },
  header:          { backgroundColor: '#1565C0', padding: 20, paddingBottom: 16 },
  headerTitle:     { fontSize: 22, fontWeight: '800', color: '#fff' },
  headerSubtitle:  { fontSize: 13, color: 'rgba(255,255,255,0.75)', marginTop: 2 },
  tabRow:          {
    flexDirection: 'row', backgroundColor: '#fff',
    elevation: 3, shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.08, shadowRadius: 4,
  },
  tab:             { flex: 1, alignItems: 'center', paddingVertical: 12, position: 'relative' },
  tabActive:       { backgroundColor: '#f8f9fa' },
  tabIcon:         { fontSize: 18, marginBottom: 2 },
  tabLabel:        { fontSize: 11, color: '#888', fontWeight: '600' },
  tabLabelActive:  { color: '#1565C0', fontWeight: '800' },
  tabIndicator:    {
    position: 'absolute', bottom: 0, left: 12, right: 12,
    height: 3, backgroundColor: '#1565C0', borderRadius: 2,
  },
  list:            { padding: 16, paddingBottom: 32 },
  sectionHeader:   { fontSize: 15, fontWeight: '700', color: '#333', marginBottom: 14 },
  card:            {
    backgroundColor: '#fff', borderRadius: 16, marginBottom: 14,
    flexDirection: 'row', overflow: 'hidden',
    elevation: 3, shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.08, shadowRadius: 6,
  },
  colorBar:        { width: 5 },
  cardContent:     { flex: 1, padding: 14 },
  categoryRow:     { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 6 },
  dot:             { fontSize: 10 },
  category:        { fontSize: 11, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.5 },
  title:           { fontSize: 15, fontWeight: '700', color: '#1a1a1a', lineHeight: 21, marginBottom: 6 },
  summary:         { fontSize: 12, color: '#666', lineHeight: 18, marginBottom: 10 },
  footer:          { flexDirection: 'row', alignItems: 'center', gap: 10, flexWrap: 'wrap' },
  date:            { fontSize: 11, color: '#888' },
  time:            { fontSize: 11, color: '#888' },
  readBadge:       { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 10 },
  readTime:        { fontSize: 11, fontWeight: '700' },
});
