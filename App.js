import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TextInput,
  TouchableOpacity,
  ScrollView,
  SafeAreaView,
} from 'react-native';

const NUM_SETS = 5;
const FIRST_SET_RATIO = 0.40;
const LAST_SET_RATIO = 0.65;

function generateSets(maxReps, trainingNumber = 1) {
  const increment = (LAST_SET_RATIO - FIRST_SET_RATIO) / (NUM_SETS - 1);
  // Each subsequent training session bumps the base ratio slightly
  const sessionBoost = (trainingNumber - 1) * 0.025;

  return Array.from({ length: NUM_SETS }, (_, i) => {
    const ratio = Math.min(FIRST_SET_RATIO + sessionBoost + increment * i, 1);
    return Math.max(1, Math.round(maxReps * ratio));
  });
}

function SetupScreen({ onStart }) {
  const [maxInput, setMaxInput] = useState('');
  const max = parseInt(maxInput, 10);
  const valid = !isNaN(max) && max > 0;

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.setupCard}>
        <Text style={styles.title}>Dips Trainer</Text>
        <Text style={styles.subtitle}>Enter your max reps</Text>

        <TextInput
          style={styles.input}
          keyboardType="number-pad"
          value={maxInput}
          onChangeText={setMaxInput}
          placeholder="e.g. 20"
          placeholderTextColor="#999"
          maxLength={3}
        />

        {valid && (
          <View style={styles.preview}>
            <Text style={styles.previewTitle}>Training 1 preview</Text>
            {generateSets(max, 1).map((reps, i) => (
              <Text key={i} style={styles.previewRow}>
                Set {i + 1}: {reps} reps ({Math.round((FIRST_SET_RATIO + ((LAST_SET_RATIO - FIRST_SET_RATIO) / (NUM_SETS - 1)) * i) * 100)}% of max)
              </Text>
            ))}
          </View>
        )}

        <TouchableOpacity
          style={[styles.btn, !valid && styles.btnDisabled]}
          onPress={() => valid && onStart(max)}
          disabled={!valid}
        >
          <Text style={styles.btnText}>Start Training</Text>
        </TouchableOpacity>
      </View>
      <StatusBar style="light" />
    </SafeAreaView>
  );
}

function TrainingScreen({ maxReps, trainingNumber, onFinish, onReset }) {
  const sets = generateSets(maxReps, trainingNumber);
  const [completed, setCompleted] = useState(Array(NUM_SETS).fill(false));
  const [actualReps, setActualReps] = useState(sets.map(String));

  const allDone = completed.every(Boolean);

  function toggleSet(i) {
    setCompleted(prev => {
      const next = [...prev];
      next[i] = !next[i];
      return next;
    });
  }

  const firstRatio = Math.round(FIRST_SET_RATIO * 100 + (trainingNumber - 1) * 2.5);
  const lastRatio = Math.round(
    Math.min(LAST_SET_RATIO * 100 + (trainingNumber - 1) * 2.5, 100)
  );

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <Text style={styles.title}>Training #{trainingNumber}</Text>
        <Text style={styles.subtitle}>
          {firstRatio}% → {lastRatio}% of max ({maxReps} reps)
        </Text>

        {sets.map((target, i) => (
          <View key={i} style={[styles.setCard, completed[i] && styles.setCardDone]}>
            <View style={styles.setHeader}>
              <Text style={styles.setLabel}>Set {i + 1}</Text>
              <Text style={styles.setTarget}>{target} reps</Text>
            </View>

            <View style={styles.setRow}>
              <TextInput
                style={[styles.repsInput, completed[i] && styles.repsInputDone]}
                keyboardType="number-pad"
                value={actualReps[i]}
                onChangeText={val => {
                  setActualReps(prev => {
                    const next = [...prev];
                    next[i] = val;
                    return next;
                  });
                }}
                maxLength={3}
                editable={!completed[i]}
              />
              <TouchableOpacity
                style={[styles.checkBtn, completed[i] && styles.checkBtnDone]}
                onPress={() => toggleSet(i)}
              >
                <Text style={styles.checkBtnText}>{completed[i] ? '✓ Done' : 'Mark Done'}</Text>
              </TouchableOpacity>
            </View>
          </View>
        ))}

        {allDone && (
          <View style={styles.doneCard}>
            <Text style={styles.doneTitle}>Session Complete!</Text>
            <Text style={styles.doneSub}>Great work. See you next training.</Text>
            <TouchableOpacity style={styles.btn} onPress={onFinish}>
              <Text style={styles.btnText}>Next Training →</Text>
            </TouchableOpacity>
          </View>
        )}

        <TouchableOpacity style={styles.resetBtn} onPress={onReset}>
          <Text style={styles.resetText}>Reset / Change Max</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

export default function App() {
  const [maxReps, setMaxReps] = useState(null);
  const [trainingNumber, setTrainingNumber] = useState(1);

  if (maxReps === null) {
    return (
      <SetupScreen
        onStart={max => {
          setMaxReps(max);
        }}
      />
    );
  }

  return (
    <TrainingScreen
      maxReps={maxReps}
      trainingNumber={trainingNumber}
      onFinish={() => setTrainingNumber(n => n + 1)}
      onReset={() => {
        setMaxReps(null);
        setTrainingNumber(1);
      }}
    />
  );
}

const colors = {
  bg: '#0f0f0f',
  card: '#1a1a1a',
  cardDone: '#1a2b1a',
  accent: '#4ade80',
  accentDim: '#166534',
  text: '#f0f0f0',
  muted: '#888',
  border: '#2a2a2a',
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 60,
  },
  setupCard: {
    flex: 1,
    justifyContent: 'center',
    padding: 24,
  },
  title: {
    fontSize: 32,
    fontWeight: '700',
    color: colors.text,
    marginBottom: 6,
  },
  subtitle: {
    fontSize: 16,
    color: colors.muted,
    marginBottom: 24,
  },
  input: {
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    padding: 16,
    fontSize: 24,
    color: colors.text,
    textAlign: 'center',
    marginBottom: 24,
  },
  preview: {
    backgroundColor: colors.card,
    borderRadius: 12,
    padding: 16,
    marginBottom: 24,
    gap: 6,
  },
  previewTitle: {
    color: colors.accent,
    fontWeight: '600',
    marginBottom: 8,
    fontSize: 14,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  previewRow: {
    color: colors.text,
    fontSize: 15,
  },
  btn: {
    backgroundColor: colors.accent,
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
  },
  btnDisabled: {
    backgroundColor: colors.accentDim,
    opacity: 0.5,
  },
  btnText: {
    color: '#000',
    fontWeight: '700',
    fontSize: 16,
  },
  setCard: {
    backgroundColor: colors.card,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: colors.border,
  },
  setCardDone: {
    backgroundColor: colors.cardDone,
    borderColor: colors.accentDim,
  },
  setHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  setLabel: {
    color: colors.muted,
    fontSize: 14,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
  setTarget: {
    color: colors.accent,
    fontSize: 14,
    fontWeight: '600',
  },
  setRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  repsInput: {
    flex: 1,
    backgroundColor: colors.bg,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    padding: 12,
    fontSize: 20,
    color: colors.text,
    textAlign: 'center',
  },
  repsInputDone: {
    color: colors.muted,
  },
  checkBtn: {
    backgroundColor: colors.border,
    borderRadius: 8,
    padding: 12,
    minWidth: 110,
    alignItems: 'center',
  },
  checkBtnDone: {
    backgroundColor: colors.accentDim,
  },
  checkBtnText: {
    color: colors.text,
    fontWeight: '600',
    fontSize: 14,
  },
  doneCard: {
    backgroundColor: colors.card,
    borderRadius: 12,
    padding: 20,
    marginTop: 8,
    marginBottom: 16,
    alignItems: 'center',
    gap: 8,
  },
  doneTitle: {
    color: colors.accent,
    fontSize: 22,
    fontWeight: '700',
  },
  doneSub: {
    color: colors.muted,
    marginBottom: 12,
  },
  resetBtn: {
    alignItems: 'center',
    padding: 12,
    marginTop: 8,
  },
  resetText: {
    color: colors.muted,
    fontSize: 14,
  },
});
