import { useEffect, useState } from "react"
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native"
import type { Transcript } from "../types"

interface TranscriptListProps {
  transcripts: Transcript[]
  onClear?: () => void
  scenario?: string
  onRespondToClarification?: () => void
}

export function TranscriptList({ transcripts, onClear, scenario, onRespondToClarification }: TranscriptListProps) {
  const [isExpanded, setIsExpanded] = useState(false)

  // Auto-expand when transcripts are added
  useEffect(() => {
    if (transcripts.length > 0) {
      setIsExpanded(true)
    }
  }, [transcripts.length])

  if (transcripts.length === 0) {
    return (
      <View style={styles.emptyContainer}>
        <Text style={styles.emptyText}>No transcripts yet</Text>
        <Text style={styles.emptySubtext}>Hold the button and speak to get started</Text>
      </View>
    )
  }

  return (
    <View style={styles.container}>
      <Pressable 
        onPress={() => setIsExpanded(!isExpanded)} 
        style={styles.header}
        accessibilityLabel={isExpanded ? "Collapse transcripts" : "Expand transcripts"}
      >
        <View style={styles.headerLeft}>
          <Text style={styles.headerText}>Transcripts</Text>
          <Text style={styles.headerCount}>({transcripts.length})</Text>
        </View>
        <View style={styles.headerRight}>
          {onClear && (
            <Pressable 
              onPress={(e) => {
                e.stopPropagation()
                onClear()
              }} 
              style={styles.clearButton} 
              accessibilityLabel="Clear all transcripts"
            >
              <Text style={styles.clearButtonText}>Clear</Text>
            </Pressable>
          )}
          <Text style={styles.expandIcon}>{isExpanded ? "▼" : "▶"}</Text>
        </View>
      </Pressable>
      
      {isExpanded && (
        <ScrollView style={styles.list} showsVerticalScrollIndicator={false}>
          {transcripts.map((transcript, index) => (
            <View key={transcript.id} style={[
              transcript.isClarification ? styles.clarificationCard : styles.card,
              index === 0 && styles.cardLatest
            ]}>
              <View style={styles.cardHeader}>
                <Text style={styles.cardTime}>{transcript.timestamp.toLocaleTimeString()}</Text>
                {transcript.followUp && <Text style={styles.followUpBadge}>Follow-up</Text>}
                {transcript.isClarification && <Text style={styles.clarificationBadge}>Clarification</Text>}
              </View>
              <Text style={transcript.isClarification ? styles.clarificationText : styles.cardText}>
                {transcript.text}
              </Text>
              {transcript.isClarification && onRespondToClarification && (
                <Pressable
                  onPress={onRespondToClarification}
                  style={styles.respondButton}
                  accessibilityLabel="Answer clarification"
                  accessibilityRole="button"
                >
                  <Text style={styles.respondButtonText}>Answer</Text>
                </Pressable>
              )}
              {scenario === "voiceAnswer" && !transcript.isClarification && (
                <View style={styles.voiceAnswerIndicator}>
                  <Text style={styles.voiceAnswerText}>🔊 Voice response played</Text>
                </View>
              )}
            </View>
          ))}
        </ScrollView>
      )}
    </View>
  )
}

export default TranscriptList;

const styles = StyleSheet.create({
  container: {
    backgroundColor: "#F5F5F5",
    height: "100%",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#E5E5E5",
    backgroundColor: "white",
  },
  headerLeft: {
    flexDirection: "row",
    alignItems: "center",
  },
  headerText: {
    fontSize: 18,
    fontWeight: "700",
    color: "#000",
    marginRight: 8,
  },
  headerCount: {
    fontSize: 14,
    fontWeight: "500",
    color: "#666",
  },
  headerRight: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  expandIcon: {
    fontSize: 14,
    color: "#666",
    fontWeight: "bold",
  },
  clearButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: "#F0F0F0",
    borderRadius: 6,
  },
  clearButtonText: {
    color: "#007AFF",
    fontWeight: "600",
    fontSize: 14,
  },
  list: {
    flex: 1,
    padding: 12,
  },
  card: {
    backgroundColor: "white",
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  cardLatest: {
    borderLeftWidth: 4,
    borderLeftColor: "#007AFF",
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  cardTime: {
    fontSize: 12,
    color: "#999",
  },
  followUpBadge: {
    backgroundColor: "#34C759",
    color: "white",
    fontSize: 11,
    fontWeight: "600",
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
  },
  cardText: {
    fontSize: 16,
    color: "#333",
    lineHeight: 22,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 40,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: "600",
    color: "#999",
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 14,
    color: "#BBB",
    textAlign: "center",
  },
  clarificationCard: {
    backgroundColor: "#FEF9E7",
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    borderLeftWidth: 4,
    borderLeftColor: "#FBBF24",
  },
  clarificationBadge: {
    backgroundColor: "#FBBF24",
    color: "white",
    fontSize: 11,
    fontWeight: "600",
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
  },
  clarificationText: {
    fontSize: 16,
    color: "#B45309",
    lineHeight: 22,
    fontWeight: "500",
  },
  respondButton: {
    marginTop: 12,
    paddingHorizontal: 16,
    paddingVertical: 10,
    backgroundColor: "#FBBF24",
    borderRadius: 6,
    alignItems: "center",
  },
  respondButtonText: {
    color: "white",
    fontWeight: "600",
    fontSize: 14,
  },
  voiceAnswerIndicator: {
    marginTop: 12,
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: "#E8F5E9",
    borderRadius: 8,
    borderLeftWidth: 3,
    borderLeftColor: "#34C759",
  },
  voiceAnswerText: {
    fontSize: 13,
    color: "#2E7D32",
    fontWeight: "500",
  },
})
