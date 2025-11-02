import { View, Text, Pressable, StyleSheet } from "react-native"

interface ClarificationBannerProps {
  prompt: string
  onRespond: () => void
}

export function ClarificationBanner({ prompt, onRespond }: ClarificationBannerProps) {
  return (
    <View style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.icon}>❓</Text>
        <View style={styles.textContainer}>
          <Text style={styles.label}>Clarification needed</Text>
          <Text style={styles.prompt}>{prompt}</Text>
        </View>
      </View>
      <Pressable
        onPress={onRespond}
        style={styles.respondButton}
        accessibilityLabel="Answer clarification"
        accessibilityRole="button"
      >
        <Text style={styles.respondText}>Answer</Text>
      </Pressable>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: "#FEF9E7",
    borderRadius: 12,
    marginHorizontal: 16,
    marginVertical: 12,
    borderLeftWidth: 4,
    borderLeftColor: "#FBBF24",
    padding: 16,
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  content: {
    flexDirection: "row",
    marginBottom: 12,
    alignItems: "flex-start",
  },
  icon: {
    fontSize: 20,
    marginRight: 12,
  },
  textContainer: {
    flex: 1,
  },
  label: {
    fontSize: 12,
    fontWeight: "600",
    color: "#92400E",
    marginBottom: 4,
  },
  prompt: {
    fontSize: 14,
    color: "#B45309",
    fontWeight: "500",
    lineHeight: 20,
  },
  respondButton: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    backgroundColor: "#FBBF24",
    borderRadius: 6,
    alignItems: "center",
  },
  respondText: {
    color: "white",
    fontWeight: "600",
    fontSize: 14,
  },
})

export default ClarificationBanner;
