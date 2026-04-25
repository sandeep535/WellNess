import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

const SIZE = 120;
const THICKNESS = 10;

// Draws a half-circle arc using two rotated Views (pure RN, no SVG)
const Arc = ({ color, rotation, opacity = 1 }) => (
  <View style={[styles.arcWrapper, { transform: [{ rotate: `${rotation}deg` }] }]}>
    <View style={[styles.arcHalf, { borderTopColor: color, borderRightColor: color, opacity }]} />
  </View>
);

const ScoreCard = ({ score, band }) => {
  // score 0-100 → 0-360 degrees
  const deg = (score / 100) * 360;

  // We render the filled arc by stacking two half-circle clips
  const firstHalf  = Math.min(deg, 180);
  const secondHalf = Math.max(deg - 180, 0);

  return (
    <View style={styles.wrapper}>
      {/* Circle */}
      <View style={styles.circleOuter}>
        {/* Track (grey full ring) */}
        <View style={styles.track} />

        {/* Progress — first 180° */}
        <View style={[styles.halfClip, styles.leftClip]}>
          <View style={[styles.arcWrapper, { transform: [{ rotate: `${firstHalf - 180}deg` }] }]}>
            <View style={[styles.arcHalf, { borderTopColor: band.color, borderRightColor: band.color }]} />
          </View>
        </View>

        {/* Progress — second 180° (only shown if score > 50) */}
        {deg > 180 && (
          <View style={[styles.halfClip, styles.rightClip]}>
            <View style={[styles.arcWrapper, { transform: [{ rotate: `${secondHalf - 180}deg` }] }]}>
              <View style={[styles.arcHalf, { borderTopColor: band.color, borderRightColor: band.color }]} />
            </View>
          </View>
        )}

        {/* Inner white circle */}
        <View style={styles.innerCircle}>
          <Text style={[styles.scoreNum, { color: band.color }]}>{score}</Text>
          <Text style={styles.scoreOf}>/100</Text>
        </View>
      </View>

      {/* Info */}
      <View style={styles.info}>
        <View style={[styles.badge, { backgroundColor: band.color + '18', borderColor: band.color }]}>
          <Text style={[styles.badgeText, { color: band.color }]}>{band.label}</Text>
        </View>
        <Text style={styles.desc}>{band.description}</Text>
        <Text style={styles.scoreLabel}>Wellness Score</Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 20,
    marginVertical: 12,
    elevation: 3,
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 8,
    gap: 20,
  },
  circleOuter: {
    width: SIZE,
    height: SIZE,
    justifyContent: 'center',
    alignItems: 'center',
  },
  track: {
    position: 'absolute',
    width: SIZE,
    height: SIZE,
    borderRadius: SIZE / 2,
    borderWidth: THICKNESS,
    borderColor: '#e8ecf0',
  },
  halfClip: {
    position: 'absolute',
    width: SIZE,
    height: SIZE,
    overflow: 'hidden',
  },
  leftClip:  { left: 0,        top: 0 },
  rightClip: { left: SIZE / 2, top: 0, width: SIZE / 2 },
  arcWrapper: {
    position: 'absolute',
    width: SIZE,
    height: SIZE,
    justifyContent: 'center',
    alignItems: 'center',
  },
  arcHalf: {
    width: SIZE,
    height: SIZE,
    borderRadius: SIZE / 2,
    borderWidth: THICKNESS,
    borderTopColor: 'transparent',
    borderRightColor: 'transparent',
    borderBottomColor: 'transparent',
    borderLeftColor: 'transparent',
  },
  innerCircle: {
    width: SIZE - THICKNESS * 2 - 4,
    height: SIZE - THICKNESS * 2 - 4,
    borderRadius: (SIZE - THICKNESS * 2 - 4) / 2,
    backgroundColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
  },
  scoreNum:    { fontSize: 32, fontWeight: 'bold', lineHeight: 36 },
  scoreOf:     { fontSize: 11, color: '#aaa', marginTop: -2 },
  info:        { flex: 1, gap: 8 },
  badge: {
    alignSelf: 'flex-start',
    borderWidth: 1.5,
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 4,
  },
  badgeText:   { fontSize: 13, fontWeight: '700' },
  desc:        { fontSize: 12, color: '#666', lineHeight: 18 },
  scoreLabel:  { fontSize: 11, color: '#aaa', fontWeight: '600' },
});

export default ScoreCard;
