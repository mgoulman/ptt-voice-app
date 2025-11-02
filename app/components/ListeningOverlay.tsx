import { MaterialIcons } from "@expo/vector-icons"
import { useEffect, useRef } from "react"
import { Animated, Pressable, StyleSheet, Text, View } from "react-native"

interface ListeningOverlayProps {
  recordingTime: number
  onCancel: () => void
  isCancelIntent?: boolean
  isRecordingClarification?: boolean
  onSubmit?: () => void
}

export function ListeningOverlay({ recordingTime, onCancel, isCancelIntent = false, isRecordingClarification = false, onSubmit }: ListeningOverlayProps) {
  const pulseAnim = useRef(new Animated.Value(1)).current
  const slideAnim = useRef(new Animated.Value(0)).current
  const cancelPulseAnim = useRef(new Animated.Value(1)).current

  useEffect(() => {
    // Pulsing animation for recording indicator
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.2,
          duration: 800,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 800,
          useNativeDriver: true,
        }),
      ])
    ).start()

    // Slide-in animation for cancel hint
    Animated.sequence([
      Animated.delay(500),
      Animated.timing(slideAnim, {
        toValue: 1,
        duration: 300,
        useNativeDriver: true,
      }),
    ]).start()

    // Cancel zone pulse when active
    if (isCancelIntent) {
      Animated.loop(
        Animated.sequence([
          Animated.timing(cancelPulseAnim, {
            toValue: 1.1,
            duration: 400,
            useNativeDriver: true,
          }),
          Animated.timing(cancelPulseAnim, {
            toValue: 1,
            duration: 400,
            useNativeDriver: true,
          }),
        ])
      ).start()
    } else {
      cancelPulseAnim.setValue(1)
    }
  }, [pulseAnim, slideAnim, cancelPulseAnim, isCancelIntent])

  const slideTransform = slideAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [100, 0],
  })

  return (
    <View style={styles.overlay} pointerEvents="box-none">
      <View style={styles.content}>
        <Animated.View style={[styles.indicator, { transform: [{ scale: pulseAnim }] }]}>
          <MaterialIcons name="mic" size={50} color="white" />
        </Animated.View>
        <Text style={styles.title}>Recording...</Text>
        <Text style={styles.timer}>{formatTime(recordingTime)}</Text>
        
        {isRecordingClarification && onSubmit ? (
          <Pressable onPress={onSubmit} style={styles.submitButton}>
            <Text style={styles.submitButtonText}>Submit Response</Text>
          </Pressable>
        ) : (
          <Animated.View
            style={[
              styles.hintContainer,
              {
                opacity: slideAnim,
                transform: [{ translateY: slideTransform }],
              },
            ]}
          >
            <Text style={styles.hintText}>💡 Slide down to cancel</Text>
          </Animated.View>
        )}
      </View>

      <Animated.View
        style={[
          styles.cancelZoneContainer,
          { transform: [{ scale: cancelPulseAnim }] },
        ]}
      >
        <Pressable
          onPress={onCancel}
          style={[styles.cancelZone, isCancelIntent && styles.cancelZoneActive]}
          accessibilityLabel="Cancel recording"
          accessibilityRole="button"
        >
          <Text style={styles.cancelIcon}>✕</Text>
          <Text style={[styles.cancelZoneText, isCancelIntent && styles.cancelZoneTextActive]}>
            Cancel
          </Text>
        </Pressable>
      </Animated.View>
    </View>
  )
}

function formatTime(ms: number): string {
  const seconds = Math.floor(ms / 1000)
  const minutes = Math.floor(seconds / 60)
  const secs = seconds % 60
  return `${minutes}:${secs < 10 ? "0" : ""}${secs}`
}

const styles = StyleSheet.create({
  overlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(0, 0, 0, 0.75)",
    justifyContent: "center",
    alignItems: "center",
    zIndex: 20,
  },
  content: {
    backgroundColor: "white",
    borderRadius: 20,
    padding: 32,
    alignItems: "center",
    minWidth: 280,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  indicator: {
    width: 90,
    height: 90,
    borderRadius: 45,
    backgroundColor: "#FF3B30",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 20,
    shadowColor: "#FF3B30",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
    elevation: 5,
  },
  indicatorText: {
    fontSize: 45,
  },
  title: {
    fontSize: 18,
    fontWeight: "600",
    marginBottom: 12,
    color: "#000",
  },
  timer: {
    fontSize: 36,
    fontWeight: "bold",
    color: "#FF3B30",
    marginBottom: 16,
    fontFamily: "Courier New",
  },
  hintContainer: {
    marginTop: 8,
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: "#FFF9E6",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#FFD700",
  },
  hintText: {
    fontSize: 13,
    color: "#D48806",
    fontWeight: "500",
    textAlign: "center",
  },
  cancelZoneContainer: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    height: 140,
  },
  cancelZone: {
    flex: 1,
    backgroundColor: "rgba(255, 59, 48, 0.15)",
    alignItems: "center",
    justifyContent: "center",
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
  },
  cancelZoneActive: {
    backgroundColor: "rgba(255, 59, 48, 0.6)",
  },
  cancelIcon: {
    fontSize: 32,
    marginBottom: 4,
  },
  cancelZoneText: {
    color: "#FF3B30",
    fontWeight: "700",
    fontSize: 14,
  },
  cancelZoneTextActive: {
    color: "#FFFFFF",
  },
  submitButton: {
    marginTop: 16,
    paddingHorizontal: 32,
    paddingVertical: 14,
    backgroundColor: "#34C759",
    borderRadius: 12,
    shadowColor: "#34C759",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.4,
    shadowRadius: 4,
    elevation: 4,
  },
  submitButtonText: {
    color: "white",
    fontWeight: "700",
    fontSize: 16,
    textAlign: "center",
  },
})

export default ListeningOverlay;
