import React, { useEffect, useRef } from 'react';
import { View, Animated, StyleSheet, ScrollView } from 'react-native';

const Shimmer = ({ style }) => {
  const anim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(anim, { toValue: 1, duration: 900, useNativeDriver: true }),
        Animated.timing(anim, { toValue: 0, duration: 900, useNativeDriver: true }),
      ])
    ).start();
  }, [anim]);

  const opacity = anim.interpolate({ inputRange: [0, 1], outputRange: [0.35, 0.75] });

  return <Animated.View style={[styles.shimmer, style, { opacity }]} />;
};

const SkeletonRow = () => (
  <View style={styles.itemRow}>
    <Shimmer style={styles.iconBox} />
    <View style={styles.itemInfo}>
      <Shimmer style={styles.lineWide} />
      <Shimmer style={[styles.lineNarrow, { marginTop: 6 }]} />
    </View>
    <Shimmer style={styles.lineSmall} />
  </View>
);

const SectionCard = ({ rows = 2, showActions = true }) => (
  <View style={styles.card}>
    <View style={styles.cardHeader}>
      <Shimmer style={styles.sectionTitle} />
      {showActions && (
        <View style={styles.cardHeaderRight}>
          <Shimmer style={styles.actionChip} />
          <Shimmer style={styles.actionChip} />
        </View>
      )}
    </View>
    {Array.from({ length: rows }).map((_, i) => <SkeletonRow key={i} />)}
  </View>
);

export default function DashboardSkeleton() {
  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content} scrollEnabled={false}>

      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <Shimmer style={styles.avatar} />
          <View>
            <Shimmer style={styles.greetingLine} />
            <Shimmer style={[styles.subLine, { marginTop: 6 }]} />
          </View>
        </View>
        <Shimmer style={styles.logoutLine} />
      </View>

      {/* Score Card */}
      <View style={styles.scoreCard}>
        <Shimmer style={styles.scoreCircle} />
        <View style={styles.scoreInfo}>
          <Shimmer style={styles.scoreBadge} />
          <Shimmer style={[styles.lineWide, { marginTop: 10 }]} />
          <Shimmer style={[styles.lineNarrow, { marginTop: 6 }]} />
          <Shimmer style={[styles.lineSmall, { marginTop: 6 }]} />
        </View>
      </View>

      {/* Quick Actions */}
      <View style={styles.quickRow}>
        <Shimmer style={styles.quickBtn} />
        <Shimmer style={styles.quickBtn} />
      </View>

      {/* Appointments */}
      <SectionCard rows={2} />

      {/* Tasks */}
      <SectionCard rows={2} />

      {/* News Section */}
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <Shimmer style={styles.sectionTitle} />
        </View>
        {/* Tab row */}
        <View style={styles.tabRow}>
          {[1, 2, 3, 4].map(i => <Shimmer key={i} style={styles.tabChip} />)}
        </View>
        {/* Article cards */}
        {[1, 2].map(i => (
          <View key={i} style={styles.articleCard}>
            <Shimmer style={styles.articleBar} />
            <View style={styles.articleContent}>
              <Shimmer style={styles.lineSmall} />
              <Shimmer style={[styles.lineWide, { marginTop: 6 }]} />
              <Shimmer style={[styles.lineWide, { marginTop: 4 }]} />
              <Shimmer style={[styles.lineNarrow, { marginTop: 4 }]} />
              <View style={[styles.cardHeader, { marginTop: 8 }]}>
                <Shimmer style={styles.lineSmall} />
                <Shimmer style={styles.actionChip} />
              </View>
            </View>
          </View>
        ))}
      </View>

      {/* Feature Grid */}
      <View style={styles.grid}>
        <Shimmer style={styles.featureCard} />
        <Shimmer style={styles.featureCard} />
      </View>

    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container:      { flex: 1, backgroundColor: '#f0f4f8' },
  content:        { padding: 16, paddingBottom: 32 },
  shimmer:        { backgroundColor: '#d0d8e4', borderRadius: 8 },

  // Header
  header:         { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 },
  headerLeft:     { flexDirection: 'row', alignItems: 'center', gap: 10 },
  avatar:         { width: 44, height: 44, borderRadius: 22 },
  greetingLine:   { width: 130, height: 14, borderRadius: 7 },
  subLine:        { width: 90, height: 10, borderRadius: 5 },
  logoutLine:     { width: 50, height: 12, borderRadius: 6 },

  // Score Card
  scoreCard:      { flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', borderRadius: 20, padding: 20, marginVertical: 12, elevation: 3, gap: 20 },
  scoreCircle:    { width: 120, height: 120, borderRadius: 60 },
  scoreInfo:      { flex: 1 },
  scoreBadge:     { width: 90, height: 26, borderRadius: 13 },

  // Quick Actions
  quickRow:       { flexDirection: 'row', gap: 10, marginBottom: 14 },
  quickBtn:       { flex: 1, height: 68, borderRadius: 14 },

  // Section Cards
  card:           { backgroundColor: '#fff', borderRadius: 16, padding: 16, marginBottom: 14, elevation: 2 },
  cardHeader:     { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  cardHeaderRight:{ flexDirection: 'row', gap: 10 },
  sectionTitle:   { width: 160, height: 14, borderRadius: 7 },
  actionChip:     { width: 56, height: 14, borderRadius: 7 },

  // Item Rows
  itemRow:        { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 10, borderTopWidth: 1, borderTopColor: '#f0f4f8' },
  iconBox:        { width: 42, height: 42, borderRadius: 12 },
  itemInfo:       { flex: 1 },
  lineWide:       { width: '80%', height: 12, borderRadius: 6 },
  lineNarrow:     { width: '50%', height: 10, borderRadius: 5 },
  lineSmall:      { width: 60, height: 10, borderRadius: 5 },

  // News Tabs
  tabRow:         { flexDirection: 'row', gap: 8, marginBottom: 14 },
  tabChip:        { flex: 1, height: 36, borderRadius: 8 },

  // Article Cards
  articleCard:    { flexDirection: 'row', backgroundColor: '#f8f9fa', borderRadius: 12, marginBottom: 10, overflow: 'hidden' },
  articleBar:     { width: 4, backgroundColor: '#d0d8e4' },
  articleContent: { flex: 1, padding: 12 },

  // Feature Grid
  grid:           { flexDirection: 'row', gap: 12 },
  featureCard:    { flex: 1, height: 90, borderRadius: 16 },
});
