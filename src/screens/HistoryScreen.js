import React, { useEffect, useState } from 'react';
import {
  View, Text, FlatList, StyleSheet,
  ActivityIndicator, TouchableOpacity, Alert, ScrollView, Dimensions,
} from 'react-native';
import { getVitalsHistory } from '../services/firebaseService';
import { getScoreBand } from '../config/scoreConfig';

const SCREEN_W = Dimensions.get('window').width;
const CHART_W  = SCREEN_W - 32;
const CHART_H  = 180;
const PAD_L    = 36;
const PAD_R    = 12;
const PAD_T    = 12;
const PAD_B    = 28;
const PLOT_W   = CHART_W - PAD_L - PAD_R;
const PLOT_H   = CHART_H - PAD_T - PAD_B;

const METRICS = [
  { key: 'systolic',   label: 'Systolic',   color: '#E53935', min: 80,  max: 160 },
  { key: 'diastolic',  label: 'Diastolic',  color: '#FB8C00', min: 50,  max: 110 },
  { key: 'heartRate',  label: 'Heart Rate', color: '#1565C0', min: 40,  max: 130 },
  { key: 'oxygenLevel',label: 'SpO₂',       color: '#43A047', min: 88,  max: 100 },
  { key: 'bmi',        label: 'BMI',        color: '#7B1FA2', min: 15,  max: 40  },
];

// ─── Line Segment between two points ─────────────────────────────────────────
function LineSegment({ x1, y1, x2, y2, color }) {
  const dx     = x2 - x1;
  const dy     = y2 - y1;
  const length = Math.sqrt(dx * dx + dy * dy);
  const angle  = Math.atan2(dy, dx) * (180 / Math.PI);
  // RN rotates around center, so position at midpoint
  const cx = (x1 + x2) / 2;
  const cy = (y1 + y2) / 2;
  return (
    <View
      style={{
        position: 'absolute',
        left: cx - length / 2,
        top: cy - 1,
        width: length,
        height: 2,
        backgroundColor: color,
        transform: [{ rotate: `${angle}deg` }],
        opacity: 0.9,
      }}
    />
  );
}

// ─── Mini Chart ───────────────────────────────────────────────────────────────
function VitalsChart({ data }) {
  const [activeMetrics, setActiveMetrics] = useState(
    METRICS.reduce((acc, m) => ({ ...acc, [m.key]: true }), {})
  );

  if (data.length < 2) {
    return (
      <View style={styles.chartEmpty}>
        <Text style={styles.chartEmptyText}>Need at least 2 records to show graph</Text>
      </View>
    );
  }

  // oldest → newest left to right
  const sorted = [...data].reverse();

  const getY = (value, min, max) => {
    const clamped = Math.min(Math.max(value, min), max);
    return PAD_T + PLOT_H - ((clamped - min) / (max - min)) * PLOT_H;
  };

  const getX = (index) =>
    PAD_L + (index / (sorted.length - 1)) * PLOT_W;

  // Y-axis grid lines (5 lines)
  const gridLines = [0, 0.25, 0.5, 0.75, 1].map(r => PAD_T + r * PLOT_H);

  return (
    <View>
      {/* Legend toggles */}
      <View style={styles.legendRow}>
        {METRICS.map(m => (
          <TouchableOpacity
            key={m.key}
            style={[styles.legendItem, !activeMetrics[m.key] && styles.legendItemOff]}
            onPress={() => setActiveMetrics(prev => ({ ...prev, [m.key]: !prev[m.key] }))}
          >
            <View style={[styles.legendDot, { backgroundColor: m.color }]} />
            <Text style={[styles.legendLabel, !activeMetrics[m.key] && { color: '#bbb' }]}>
              {m.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Chart canvas */}
      <View style={{ width: CHART_W, height: CHART_H }}>

        {/* Grid lines */}
        {gridLines.map((y, i) => (
          <View key={i} style={[styles.gridLine, { top: y, left: PAD_L, width: PLOT_W }]} />
        ))}

        {/* Y-axis label */}
        <Text style={[styles.yAxisLabel, { top: PAD_T + PLOT_H / 2 - 6 }]}>val</Text>

        {/* Lines per metric */}
        {METRICS.filter(m => activeMetrics[m.key]).map(m =>
          sorted.slice(0, -1).map((point, i) => {
            const x1 = getX(i);
            const y1 = getY(point[m.key], m.min, m.max);
            const x2 = getX(i + 1);
            const y2 = getY(sorted[i + 1][m.key], m.min, m.max);
            return <LineSegment key={`${m.key}-${i}`} x1={x1} y1={y1} x2={x2} y2={y2} color={m.color} />;
          })
        )}

        {/* Dots per metric */}
        {METRICS.filter(m => activeMetrics[m.key]).map(m =>
          sorted.map((point, i) => {
            const x = getX(i);
            const y = getY(point[m.key], m.min, m.max);
            return (
              <View
                key={`${m.key}-dot-${i}`}
                style={[styles.dot, { left: x - 4, top: y - 4, backgroundColor: m.color }]}
              />
            );
          })
        )}

        {/* X-axis date labels — show max 5 evenly */}
        {sorted.map((point, i) => {
          const step = Math.max(1, Math.floor((sorted.length - 1) / 4));
          if (i % step !== 0 && i !== sorted.length - 1) return null;
          const date = point.createdAt?.toDate?.()?.toLocaleDateString('en-IN', { day: '2-digit', month: 'short' }) || '';
          const x = getX(i);
          return (
            <Text key={`date-${i}`} style={[styles.xLabel, { left: x - 16, top: CHART_H - PAD_B + 6 }]}>
              {date}
            </Text>
          );
        })}
      </View>
    </View>
  );
}

// ─── Main Screen ──────────────────────────────────────────────────────────────
const HistoryScreen = ({ navigation, employee }) => {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const data = await getVitalsHistory(employee.employeeId);
        setHistory(data);
      } catch (e) {
        Alert.alert('Error', e.message);
      } finally {
        setLoading(false);
      }
    })();
  }, [employee]);

  if (loading) return <ActivityIndicator style={styles.center} size="large" color="#1565C0" />;

  // Last 30 days
  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
  const monthData = history.filter(h => {
    const d = h.createdAt?.toDate?.();
    return d && d >= thirtyDaysAgo;
  });

  const renderItem = ({ item }) => {
    const band = getScoreBand(item.score);
    const date = item.createdAt?.toDate?.()?.toLocaleDateString() || 'N/A';
    return (
      <TouchableOpacity
        style={[styles.card, { borderLeftColor: band.color }]}
        onPress={() => navigation.navigate('HistoryDetail', { record: item })}
      >
        <View style={styles.row}>
          <Text style={[styles.bandLabel, { color: band.color }]}>{band.label}</Text>
          <Text style={styles.date}>{date}</Text>
        </View>
        <Text style={styles.score}>Score: {item.score}/100</Text>
        <Text style={styles.meta}>
          HR: {item.heartRate} bpm · BP: {item.systolic}/{item.diastolic} · O₂: {item.oxygenLevel}% · BMI: {item.bmi}
        </Text>
      </TouchableOpacity>
    );
  };

  return (
    <FlatList
      data={history}
      keyExtractor={item => item.id}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
      ListHeaderComponent={
        <>
          {/* Graph Card */}
          <View style={styles.graphCard}>
            <Text style={styles.graphTitle}>📈 Last 30 Days — Vitals Trend</Text>
            <Text style={styles.graphSub}>
              {monthData.length} record{monthData.length !== 1 ? 's' : ''} · tap legend to toggle
            </Text>
            <VitalsChart data={monthData} />
          </View>

          <Text style={styles.listTitle}>All Records</Text>
        </>
      }
      ListEmptyComponent={<Text style={styles.empty}>No records found</Text>}
      renderItem={renderItem}
    />
  );
};

const styles = StyleSheet.create({
  content:        { padding: 16, paddingBottom: 32, backgroundColor: '#faffff' },
  center:         { flex: 1, justifyContent: 'center', alignItems: 'center' },
  graphCard:      { backgroundColor: '#fff', borderRadius: 16, padding: 16, marginBottom: 16, elevation: 2 },
  graphTitle:     { fontSize: 15, fontWeight: '700', color: '#1a1a1a', marginBottom: 2 },
  graphSub:       { fontSize: 11, color: '#888', marginBottom: 12 },
  legendRow:      { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 10 },
  legendItem:     { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 8, paddingVertical: 4, borderRadius: 12, backgroundColor: '#f5f5f5' },
  legendItemOff:  { opacity: 0.4 },
  legendDot:      { width: 8, height: 8, borderRadius: 4 },
  legendLabel:    { fontSize: 11, fontWeight: '600', color: '#333' },
  gridLine:       { position: 'absolute', height: 1, backgroundColor: '#f0f0f0' },
  yAxisLabel:     { position: 'absolute', left: 0, fontSize: 9, color: '#bbb', width: 30, textAlign: 'right' },
  dot:            { position: 'absolute', width: 8, height: 8, borderRadius: 4 },
  xLabel:         { position: 'absolute', fontSize: 9, color: '#888', width: 32, textAlign: 'center' },
  chartEmpty:     { height: 80, justifyContent: 'center', alignItems: 'center' },
  chartEmptyText: { color: '#aaa', fontSize: 13 },
  listTitle:      { fontSize: 13, fontWeight: '700', color: '#1565C0', letterSpacing: 1, marginBottom: 10 },
  card:           { backgroundColor: '#fff', borderRadius: 12, padding: 14, marginBottom: 10, borderLeftWidth: 5, elevation: 2 },
  row:            { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 },
  bandLabel:      { fontWeight: 'bold', fontSize: 15 },
  date:           { color: '#888', fontSize: 12 },
  score:          { fontSize: 14, fontWeight: '700', color: '#333', marginBottom: 2 },
  meta:           { fontSize: 12, color: '#666' },
  empty:          { textAlign: 'center', color: '#888', marginTop: 40 },
});

export default HistoryScreen;
