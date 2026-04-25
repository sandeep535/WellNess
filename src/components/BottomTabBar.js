import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Platform } from 'react-native';

const TABS = [
  { key: 'Home',           label: 'Home',      icon: '🏠' },
  { key: 'Vitals',         label: 'Vitals',    icon: '📊' },
  { key: 'Tasks',          label: 'Tasks',     icon: '✅' },
  { key: 'MedicalHistory', label: 'Medical',   icon: '🏥' },
  { key: 'Documents',      label: 'Documents', icon: '📂' },
];

export default function BottomTabBar({ active, onPress }) {
  return (
    <View style={styles.bar}>
      {TABS.map(tab => {
        const isActive = active === tab.key;
        return (
          <TouchableOpacity
            key={tab.key}
            style={styles.tab}
            onPress={() => onPress(tab.key)}
            activeOpacity={0.7}
          >
            {isActive && <View style={styles.activePill} />}
            <Text style={[styles.icon, isActive && styles.iconActive]}>{tab.icon}</Text>
            <Text style={[styles.label, isActive && styles.labelActive]}>{tab.label}</Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderTopColor: '#e8ecf0',
    paddingBottom: Platform.OS === 'ios' ? 20 : 8,
    paddingTop: 8,
    elevation: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -3 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    paddingTop: 4,
  },
  activePill: {
    position: 'absolute',
    top: -8,
    width: 32,
    height: 3,
    borderRadius: 2,
    backgroundColor: '#1565C0',
  },
  icon:        { fontSize: 22, marginBottom: 3 },
  iconActive:  { },
  label:       { fontSize: 10, color: '#999', fontWeight: '600' },
  labelActive: { color: '#1565C0', fontWeight: '800' },
});
