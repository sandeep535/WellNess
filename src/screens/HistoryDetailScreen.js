import React from 'react';
import { View, Text, FlatList, StyleSheet, ScrollView } from 'react-native';
import { getScoreBand } from '../config/scoreConfig';
import ScoreCard from '../components/ScoreCard';

const HistoryDetailScreen = ({ route }) => {
  const { record } = route.params;
  const band = getScoreBand(record.score);
  const date = record.createdAt?.toDate?.()?.toLocaleString() || 'N/A';

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.date}>Recorded: {date}</Text>
      <ScoreCard score={record.score} band={band} />

      <View style={styles.vitalsBox}>
        <Text style={styles.sectionTitle}>Vitals</Text>
        {[
          ['Height',         `${record.height} cm`],
          ['Weight',         `${record.weight} kg`],
          ['BMI',            record.bmi],
          ['Blood Pressure', `${record.systolic}/${record.diastolic} mmHg`],
          ['Heart Rate',     `${record.heartRate} bpm`],
          ['Oxygen Level',   `${record.oxygenLevel}%`],
        ].map(([label, value]) => (
          <View key={label} style={styles.row}>
            <Text style={styles.vLabel}>{label}</Text>
            <Text style={styles.vValue}>{value}</Text>
          </View>
        ))}
      </View>

      <Text style={styles.sectionTitle}>Tasks Assigned</Text>
      <FlatList
        data={record.tasks}
        keyExtractor={item => item.id}
        scrollEnabled={false}
        renderItem={({ item }) => (
          <View style={styles.taskRow}>
            <Text style={styles.bullet}>•</Text>
            <View>
              <Text style={styles.taskTitle}>{item.title}</Text>
              <Text style={styles.priority}>{item.priority.toUpperCase()}</Text>
            </View>
          </View>
        )}
      />
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { padding: 16, backgroundColor: '#faffff' },
  date: { textAlign: 'center', color: '#888', marginBottom: 4 },
  vitalsBox: { backgroundColor: '#fff', borderRadius: 10, padding: 14, marginBottom: 16, elevation: 1 },
  sectionTitle: { fontSize: 16, fontWeight: 'bold', color: '#333', marginBottom: 10 },
  row: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 6, borderBottomWidth: 1, borderBottomColor: '#f0f0f0' },
  vLabel: { color: '#555', fontSize: 14 },
  vValue: { color: '#1565C0', fontWeight: '600', fontSize: 14 },
  taskRow: { flexDirection: 'row', backgroundColor: '#fff', borderRadius: 10, padding: 12, marginBottom: 8, elevation: 1 },
  bullet: { fontSize: 16, marginRight: 8, color: '#1565C0' },
  taskTitle: { fontSize: 14, color: '#333' },
  priority: { fontSize: 10, color: '#888', marginTop: 2 },
});

export default HistoryDetailScreen;
