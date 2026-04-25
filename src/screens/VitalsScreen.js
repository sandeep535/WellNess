import React, { useState, useEffect } from 'react';
import {
  View, Text, TextInput, TouchableOpacity,
  StyleSheet, Alert, ScrollView, ActivityIndicator, FlatList, Dimensions,
} from 'react-native';
import { saveVitals, getVitalsHistory } from '../services/firebaseService';
import { getScoreBand } from '../config/scoreConfig';
import ScoreCard from '../components/ScoreCard';

const SCREEN_W = Dimensions.get('window').width;
const CHART_W  = SCREEN_W - 64; // card padding
const CHART_H  = 160;
const PAD_L    = 38;
const PAD_B    = 24;
const PAD_T    = 8;
const PLOT_W   = CHART_W - PAD_L - 8;
const PLOT_H   = CHART_H - PAD_T - PAD_B;

const METRICS = [
  { key: 'systolic',    label: 'Systolic',   color: '#E53935', min: 80,  max: 160 },
  { key: 'diastolic',   label: 'Diastolic',  color: '#FB8C00', min: 50,  max: 110 },
  { key: 'heartRate',   label: 'Heart Rate', color: '#1565C0', min: 40,  max: 130 },
  { key: 'oxygenLevel', label: 'SpO₂',       color: '#43A047', min: 88,  max: 100 },
  { key: 'bmi',         label: 'BMI',        color: '#7B1FA2', min: 15,  max: 40  },
];

// ─── Line using midpoint rotation (RN compatible) ─────────────────────────────
function Line({ x1, y1, x2, y2, color }) {
  if (!isFinite(x1) || !isFinite(y1) || !isFinite(x2) || !isFinite(y2)) return null;
  const dx = x2 - x1, dy = y2 - y1;
  const len = Math.sqrt(dx * dx + dy * dy);
  if (!isFinite(len) || len === 0) return null;
  const angle = Math.atan2(dy, dx) * (180 / Math.PI);
  const cx = (x1 + x2) / 2, cy = (y1 + y2) / 2;
  return (
    <View style={{
      position: 'absolute',
      left: cx - len / 2,
      top:  cy - 1.5,
      width: len, height: 3,
      backgroundColor: color,
      borderRadius: 2,
      transform: [{ rotate: `${angle}deg` }],
    }} />
  );
}

// ─── Vitals Chart ─────────────────────────────────────────────────────────────
function VitalsChart({ data }) {
  const [active, setActive] = useState(
    METRICS.reduce((a, m) => ({ ...a, [m.key]: true }), {})
  );

  const sorted = [...data].reverse(); // oldest → newest
  const n = sorted.length;

  const getX = i => PAD_L + (n <= 1 ? PLOT_W / 2 : (i / (n - 1)) * PLOT_W);
  const getY = (val, min, max) => {
    const v = parseFloat(val);
    if (!isFinite(v)) return null;
    const clamped = Math.min(Math.max(v, min), max);
    return PAD_T + PLOT_H - ((clamped - min) / (max - min)) * PLOT_H;
  };

  const yLabels = [0, 0.5, 1];

  return (
    <View>
      {/* Legend */}
      <View style={cs.legendRow}>
        {METRICS.map(m => (
          <TouchableOpacity
            key={m.key}
            style={[cs.chip, { borderColor: m.color, opacity: active[m.key] ? 1 : 0.35 }]}
            onPress={() => setActive(p => ({ ...p, [m.key]: !p[m.key] }))}
          >
            <View style={[cs.dot, { backgroundColor: m.color }]} />
            <Text style={cs.chipText}>{m.label}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Canvas */}
      <View style={{ width: CHART_W, height: CHART_H }}>

        {/* Grid + Y labels */}
        {yLabels.map((r, i) => {
          const y = PAD_T + r * PLOT_H;
          return (
            <View key={i}>
              <View style={[cs.grid, { top: y, left: PAD_L, width: PLOT_W }]} />
            </View>
          );
        })}

        {/* Y axis */}
        <View style={[cs.axis, { left: PAD_L - 1, top: PAD_T, height: PLOT_H }]} />
        {/* X axis */}
        <View style={[cs.axisH, { left: PAD_L, top: PAD_T + PLOT_H, width: PLOT_W }]} />

        {/* Lines */}
        {n >= 2 && METRICS.filter(m => active[m.key]).map(m =>
          sorted.slice(0, -1).map((pt, i) => {
            const y1 = getY(pt[m.key], m.min, m.max);
            const y2 = getY(sorted[i + 1][m.key], m.min, m.max);
            if (y1 === null || y2 === null) return null;
            return (
              <Line
                key={`${m.key}-${i}`}
                x1={getX(i)} y1={y1}
                x2={getX(i + 1)} y2={y2}
                color={m.color}
              />
            );
          })
        )}

        {/* Dots */}
        {METRICS.filter(m => active[m.key]).map(m =>
          sorted.map((pt, i) => {
            const y = getY(pt[m.key], m.min, m.max);
            if (y === null) return null;
            return (
              <View key={`${m.key}-d-${i}`} style={[
                cs.dotPoint,
                { left: getX(i) - 4, top: y - 4, backgroundColor: m.color },
              ]} />
            );
          })
        )}

        {/* X date labels */}
        {sorted.map((pt, i) => {
          const total = n - 1;
          const step  = Math.max(1, Math.floor(total / 4));
          if (i !== 0 && i % step !== 0 && i !== total) return null;
          const label = pt.createdAt?.toDate?.()?.toLocaleDateString('en-IN', { day: '2-digit', month: 'short' }) || '';
          return (
            <Text key={`xl-${i}`} style={[cs.xLabel, { left: getX(i) - 14 }]}>
              {label}
            </Text>
          );
        })}
      </View>

      {n < 2 && (
        <Text style={cs.hint}>Capture at least 2 vitals to see the trend line</Text>
      )}
    </View>
  );
}

// ─── Field Status Config ──────────────────────────────────────────────────────
const getStatus = (key, value) => {
  const v = parseFloat(value);
  if (isNaN(v)) return null;
  switch (key) {
    case 'systolic':
      if (v < 100)  return { label: 'Low',      color: '#2196F3' };
      if (v <= 120) return { label: 'Optimal',  color: '#43A047' };
      if (v <= 129) return { label: 'Elevated', color: '#FB8C00' };
      return               { label: 'High',     color: '#E53935' };
    case 'diastolic':
      if (v < 70)  return { label: 'Low',      color: '#2196F3' };
      if (v <= 80) return { label: 'Optimal',  color: '#43A047' };
      if (v <= 89) return { label: 'Elevated', color: '#FB8C00' };
      return              { label: 'High',     color: '#E53935' };
    case 'heartRate':
      if (v < 60)  return { label: 'Low (Bradycardia)',  color: '#E53935' };
      if (v <= 80) return { label: 'Optimal',            color: '#43A047' };
      if (v <= 100) return { label: 'Moderate',          color: '#FB8C00' };
      return               { label: 'High (Tachycardia)', color: '#E53935' };
    case 'oxygenLevel':
      if (v < 94)  return { label: 'Critical', color: '#E53935' };
      if (v < 97)  return { label: 'Moderate', color: '#FB8C00' };
      return               { label: 'Optimal',  color: '#43A047' };
    case 'bmi':
      if (v < 18.5)  return { label: 'Underweight', color: '#2196F3' };
      if (v <= 24.9) return { label: 'Optimal',      color: '#43A047' };
      if (v <= 29.9) return { label: 'Overweight',   color: '#FB8C00' };
      return                { label: 'Obese',         color: '#E53935' };
    default: return null;
  }
};

const VitalsScreen = ({ navigation, employee }) => {
  const [tab, setTab] = useState('history');
  const [history, setHistory] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(true);
  const [form, setForm] = useState({
    height: '', weight: '', systolic: '', diastolic: '',
    heartRate: '', oxygenLevel: '',
  });
  const [bmi, setBmi] = useState(null);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadHistory();
  }, []);

  const loadHistory = async () => {
    setHistoryLoading(true);
    try {
      const data = await getVitalsHistory(employee.employeeId);
      setHistory(data);
    } catch (e) {
      Alert.alert('Error', e.message);
    } finally {
      setHistoryLoading(false);
    }
  };

  const updateField = (key, value) => {
    const updated = { ...form, [key]: value };
    setForm(updated);
    // Auto calculate BMI
    const h = parseFloat(updated.height);
    const w = parseFloat(updated.weight);
    if (h > 0 && w > 0) {
      const heightM = h / 100;
      setBmi((w / (heightM * heightM)).toFixed(1));
    } else {
      setBmi(null);
    }
  };

  const handleSubmit = async () => {
    const { height, weight, systolic, diastolic, heartRate, oxygenLevel } = form;
    if (!height || !weight || !systolic || !diastolic || !heartRate || !oxygenLevel) {
      return Alert.alert('Error', 'Please fill all fields');
    }
    if (!bmi) return Alert.alert('Error', 'Enter valid Height and Weight');

    setLoading(true);
    try {
      const vitals = {
        height: parseFloat(height),
        weight: parseFloat(weight),
        systolic: parseFloat(systolic),
        diastolic: parseFloat(diastolic),
        bloodPressure: parseFloat(systolic),
        heartRate: parseFloat(heartRate),
        oxygenLevel: parseFloat(oxygenLevel),
        bmi: parseFloat(bmi),
      };
      const res = await saveVitals(employee.employeeId, vitals);
      setResult(res);
      loadHistory();
      setTab('history');
    } catch (e) {
      Alert.alert('Error', e.message);
    } finally {
      setLoading(false);
    }
  };

  const renderField = (key, label, placeholder, unit) => {
    const status = getStatus(key, form[key]);
    return (
      <View key={key} style={styles.fieldWrap}>
        <View style={styles.labelRow}>
          <Text style={styles.label}>{label}</Text>
          {status && (
            <View style={[styles.badge, { backgroundColor: status.color }]}>
              <Text style={styles.badgeText}>{status.label}</Text>
            </View>
          )}
        </View>
        <View style={styles.inputRow}>
          <TextInput
            style={styles.input}
            placeholder={placeholder}
            keyboardType="numeric"
            value={form[key]}
            onChangeText={val => updateField(key, val)}
          />
          <Text style={styles.unit}>{unit}</Text>
        </View>
      </View>
    );
  };

  if (result) {
    return (
      <View style={styles.resultContainer}>
        <ScoreCard score={result.score} band={result.band} />
        <Text style={styles.taskHeader}>Recommended Tasks</Text>
        {result.tasks.map(t => (
          <View key={t.id} style={styles.taskRow}>
            <Text style={styles.bullet}>•</Text>
            <Text style={styles.taskText}>{t.title}</Text>
          </View>
        ))}
        <TouchableOpacity style={styles.btn} onPress={() => { setResult(null); setTab('history'); }}>
          <Text style={styles.btnText}>Done</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const renderHistoryItem = ({ item }) => {
    const band = getScoreBand(item.score);
    const date = item.createdAt?.toDate?.()?.toLocaleDateString() || 'N/A';
    return (
      <TouchableOpacity
        style={[styles.historyCard, { borderLeftColor: band.color }]}
        onPress={() => navigation.navigate('HistoryDetail', { record: item })}
      >
        <View style={styles.historyRow}>
          <Text style={[styles.bandLabel, { color: band.color }]}>{band.label}</Text>
          <Text style={styles.historyDate}>{date}</Text>
        </View>
        <Text style={styles.historyScore}>Score: {item.score}/100</Text>
        <Text style={styles.historyMeta}>
          HR: {item.heartRate} bpm · BP: {item.systolic}/{item.diastolic} · O₂: {item.oxygenLevel}% · BMI: {item.bmi}
        </Text>
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.screen}>
      {/* Tabs */}
      <View style={styles.tabRow}>
        <TouchableOpacity
          style={[styles.tab, tab === 'history' && styles.tabActive]}
          onPress={() => setTab('history')}
        >
          <Text style={[styles.tabText, tab === 'history' && styles.tabTextActive]}>📊 History</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, tab === 'capture' && styles.tabActive]}
          onPress={() => setTab('capture')}
        >
          <Text style={[styles.tabText, tab === 'capture' && styles.tabTextActive]}>➕ Capture Vitals</Text>
        </TouchableOpacity>
      </View>

      {/* History Tab */}
      {tab === 'history' && (
        historyLoading ? (
          <ActivityIndicator style={styles.center} size="large" color="#1565C0" />
        ) : (
          <FlatList
            data={history}
            keyExtractor={item => item.id}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{ padding: 16, paddingBottom: 32 }}
            renderItem={renderHistoryItem}
            ListHeaderComponent={
              <>
                {/* Graph Card — always show */}
                <View style={styles.graphCard}>
                  <Text style={styles.graphTitle}>📈 Last 30 Days — Vitals Trend</Text>
                  <Text style={styles.graphSub}>
                    {history.length} record{history.length !== 1 ? 's' : ''} · tap legend to toggle metric
                  </Text>
                  {history.length === 0 ? (
                    <View style={styles.graphEmpty}>
                      <Text style={styles.graphEmptyIcon}>📊</Text>
                      <Text style={styles.graphEmptyText}>No vitals captured yet</Text>
                      <Text style={styles.graphEmptyHint}>Capture your first vitals to see the trend</Text>
                    </View>
                  ) : (
                    <VitalsChart data={history.slice(0, 30)} />
                  )}
                </View>
                {history.length > 0 && (
                  <Text style={styles.listTitle}>ALL RECORDS</Text>
                )}
              </>
            }
            ListEmptyComponent={
              <TouchableOpacity style={[styles.btn, { marginTop: 8 }]} onPress={() => setTab('capture')}>
                <Text style={styles.btnText}>Capture First Vitals</Text>
              </TouchableOpacity>
            }
          />
        )
      )}

      {/* Capture Tab */}
      {tab === 'capture' && (
        <ScrollView contentContainerStyle={styles.container}>
          <Text style={styles.section}>Body Measurements</Text>
          {renderField('height', 'Height', '150-200', 'cm')}
          {renderField('weight', 'Weight', '40-150', 'kg')}

          <View style={styles.bmiBox}>
            <Text style={styles.bmiLabel}>BMI (Auto Calculated)</Text>
            <View style={styles.bmiRight}>
              {bmi ? (
                <>
                  <Text style={styles.bmiValue}>{bmi}</Text>
                  {(() => {
                    const s = getStatus('bmi', bmi);
                    return s ? (
                      <View style={[styles.badge, { backgroundColor: s.color }]}>
                        <Text style={styles.badgeText}>{s.label}</Text>
                      </View>
                    ) : null;
                  })()}
                </>
              ) : (
                <Text style={styles.bmiPlaceholder}>Enter height & weight</Text>
              )}
            </View>
          </View>

          <Text style={styles.section}>Blood Pressure</Text>
          <View style={styles.bpRow}>
            <View style={[styles.fieldWrap, { flex: 1, marginRight: 8 }]}>
              <View style={styles.labelRow}>
                <Text style={styles.label}>Systolic</Text>
                {getStatus('systolic', form.systolic) && (
                  <View style={[styles.badge, { backgroundColor: getStatus('systolic', form.systolic).color }]}>
                    <Text style={styles.badgeText}>{getStatus('systolic', form.systolic).label}</Text>
                  </View>
                )}
              </View>
              <View style={styles.inputRow}>
                <TextInput style={styles.input} placeholder="110-130" keyboardType="numeric" value={form.systolic} onChangeText={val => updateField('systolic', val)} />
                <Text style={styles.unit}>mmHg</Text>
              </View>
            </View>
            <View style={[styles.fieldWrap, { flex: 1 }]}>
              <View style={styles.labelRow}>
                <Text style={styles.label}>Diastolic</Text>
                {getStatus('diastolic', form.diastolic) && (
                  <View style={[styles.badge, { backgroundColor: getStatus('diastolic', form.diastolic).color }]}>
                    <Text style={styles.badgeText}>{getStatus('diastolic', form.diastolic).label}</Text>
                  </View>
                )}
              </View>
              <View style={styles.inputRow}>
                <TextInput style={styles.input} placeholder="70-90" keyboardType="numeric" value={form.diastolic} onChangeText={val => updateField('diastolic', val)} />
                <Text style={styles.unit}>mmHg</Text>
              </View>
            </View>
          </View>

          <Text style={styles.section}>Vitals</Text>
          {renderField('heartRate',   'Heart Rate',   '60-100', 'bpm')}
          {renderField('oxygenLevel', 'Oxygen Level', '95-100', '%')}

          <TouchableOpacity style={styles.btn} onPress={handleSubmit} disabled={loading}>
            {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.btnText}>Calculate Score</Text>}
          </TouchableOpacity>
        </ScrollView>
      )}
    </View>
  );
};

const cs = StyleSheet.create({
  legendRow:  { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginBottom: 12 },
  chip:       { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 8, paddingVertical: 4, borderRadius: 12, borderWidth: 1.5, backgroundColor: '#faffff' },
  dot:        { width: 8, height: 8, borderRadius: 4 },
  chipText:   { fontSize: 10, fontWeight: '600', color: '#333' },
  grid:       { position: 'absolute', height: 1, backgroundColor: '#ececec' },
  axis:       { position: 'absolute', width: 1, backgroundColor: '#ddd' },
  axisH:      { position: 'absolute', height: 1, backgroundColor: '#ddd' },
  dotPoint:   { position: 'absolute', width: 8, height: 8, borderRadius: 4 },
  xLabel:     { position: 'absolute', top: CHART_H - PAD_B + 6, fontSize: 9, color: '#888', width: 28, textAlign: 'center' },
  hint:       { textAlign: 'center', fontSize: 11, color: '#bbb', marginTop: 8 },
});

const styles = StyleSheet.create({
  screen:          { flex: 1, backgroundColor: '#faffff' },
  container:       { padding: 16, paddingBottom: 32 },
  resultContainer: { flex: 1, padding: 16, backgroundColor: '#faffff' },
  center:          { flex: 1, justifyContent: 'center', alignItems: 'center' },
  tabRow:          { flexDirection: 'row', backgroundColor: '#fff', elevation: 2 },
  tab:             { flex: 1, paddingVertical: 14, alignItems: 'center', borderBottomWidth: 2, borderBottomColor: 'transparent' },
  tabActive:       { borderBottomColor: '#1565C0' },
  tabText:         { fontSize: 13, fontWeight: '600', color: '#888' },
  tabTextActive:   { color: '#1565C0', fontWeight: '700' },
  section:         { fontSize: 13, fontWeight: '700', color: '#1565C0', marginTop: 8, marginBottom: 8, textTransform: 'uppercase', letterSpacing: 1 },
  fieldWrap:       { marginBottom: 12 },
  labelRow:        { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 },
  label:           { fontSize: 13, color: '#555', fontWeight: '600' },
  badge:           { borderRadius: 6, paddingHorizontal: 8, paddingVertical: 2 },
  badgeText:       { color: '#fff', fontSize: 11, fontWeight: '700' },
  inputRow:        { flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', borderRadius: 10, borderWidth: 1, borderColor: '#ddd' },
  input:           { flex: 1, padding: 12, fontSize: 15 },
  unit:            { paddingRight: 12, color: '#888', fontSize: 13 },
  bpRow:           { flexDirection: 'row' },
  bmiBox:          { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#E3F2FD', borderRadius: 10, padding: 14, marginBottom: 12 },
  bmiLabel:        { fontSize: 13, fontWeight: '600', color: '#1565C0' },
  bmiRight:        { flexDirection: 'row', alignItems: 'center', gap: 8 },
  bmiValue:        { fontSize: 18, fontWeight: 'bold', color: '#1565C0' },
  bmiPlaceholder:  { fontSize: 12, color: '#90CAF9' },
  btn:             { backgroundColor: '#1565C0', borderRadius: 10, padding: 16, alignItems: 'center', marginTop: 16, marginBottom: 8 },
  btnText:         { color: '#fff', fontSize: 16, fontWeight: 'bold' },
  taskHeader:      { fontSize: 16, fontWeight: 'bold', color: '#333', marginTop: 8, marginBottom: 8 },
  taskRow:         { flexDirection: 'row', marginBottom: 6 },
  bullet:          { fontSize: 16, marginRight: 8, color: '#1565C0' },
  taskText:        { fontSize: 14, color: '#444', flex: 1 },
  historyCard:     { backgroundColor: '#fff', borderRadius: 12, padding: 14, marginBottom: 10, borderLeftWidth: 5, elevation: 2 },
  historyRow:      { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 },
  bandLabel:       { fontWeight: 'bold', fontSize: 15 },
  historyDate:     { color: '#888', fontSize: 12 },
  historyScore:    { fontSize: 14, fontWeight: '700', color: '#333', marginBottom: 2 },
  historyMeta:     { fontSize: 12, color: '#666' },
  emptyState:      { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 32 },
  emptyIcon:       { fontSize: 48, marginBottom: 12 },
  emptyTitle:      { fontSize: 16, color: '#888', marginBottom: 20 },
  graphCard:       { backgroundColor: '#fff', borderRadius: 16, padding: 16, marginBottom: 14, elevation: 2 },
  graphTitle:      { fontSize: 15, fontWeight: '700', color: '#1a1a1a', marginBottom: 2 },
  graphSub:        { fontSize: 11, color: '#888', marginBottom: 12 },
  graphEmpty:      { alignItems: 'center', paddingVertical: 28 },
  graphEmptyIcon:  { fontSize: 40, marginBottom: 8 },
  graphEmptyText:  { fontSize: 14, fontWeight: '700', color: '#555', marginBottom: 4 },
  graphEmptyHint:  { fontSize: 12, color: '#aaa' },
  listTitle:       { fontSize: 11, fontWeight: '700', color: '#1565C0', letterSpacing: 1.2, marginBottom: 10 },
});

export default VitalsScreen;
