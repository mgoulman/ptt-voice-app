import { Pressable, StyleSheet, Text, View } from "react-native"
import type { VoiceApiScenario } from "../api/voiceApi"

interface ScenarioSelectorProps {
  currentScenario: VoiceApiScenario
  onScenarioChange: (scenario: VoiceApiScenario) => void
}

const SCENARIOS: VoiceApiScenario[] = ["success", "clarify", "networkError", "serverError", "voiceAnswer"]

export function ScenarioSelector({ currentScenario, onScenarioChange }: ScenarioSelectorProps) {
  return (
    <View style={styles.container}>
      <Text style={styles.label}>Test Scenario:</Text>
      <View style={styles.buttonContainer}>
        {SCENARIOS.map((scenario) => (
          <Pressable
            key={scenario}
            onPress={() => onScenarioChange(scenario)}
            style={[styles.button, currentScenario === scenario && styles.buttonActive]}
            accessibilityLabel={`Select ${scenario} scenario`}
            accessibilityRole="button"
          >
            <Text style={[styles.buttonText, currentScenario === scenario && styles.buttonTextActive]}>{scenario}</Text>
          </Pressable>
        ))}
      </View>
    </View>
  )
}

export default ScenarioSelector;

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#E5E5E5",
    backgroundColor: "white",
  },
  label: {
    fontSize: 12,
    fontWeight: "600",
    color: "#666",
    marginBottom: 8,
  },
  buttonContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  button: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: "#F0F0F0",
    borderRadius: 6,
    borderWidth: 1,
    borderColor: "#D0D0D0",
  },
  buttonActive: {
    backgroundColor: "#007AFF",
    borderColor: "#007AFF",
  },
  buttonText: {
    fontSize: 12,
    fontWeight: "500",
    color: "#333",
  },
  buttonTextActive: {
    color: "white",
  },
})
