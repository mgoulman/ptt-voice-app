"use client"

/**
 * Press-to-Talk button component
 */

import React, { useRef } from "react"
import { Animated, Dimensions, Pressable, StyleSheet, View } from "react-native"
import { MaterialIcons } from "@expo/vector-icons"

interface PttButtonProps {
  onPressIn: () => void
  onPressOut: () => void
  disabled?: boolean
  isListening?: boolean
  onSlideCancelIntentChange?: (intent: boolean) => void
}

export function PttButton({ onPressIn, onPressOut, disabled = false, isListening = false, onSlideCancelIntentChange }: PttButtonProps) {
  const scaleAnim = useRef(new Animated.Value(1)).current
  const startYRef = useRef<number | null>(null)
  const startXRef = useRef<number | null>(null)
  const intentRef = useRef<boolean>(false)
  const { height: windowHeight, width: windowWidth } = Dimensions.get("window")

  React.useEffect(() => {
    if (isListening) {
      Animated.loop(
        Animated.sequence([
          Animated.timing(scaleAnim, {
            toValue: 1.1,
            duration: 500,
            useNativeDriver: true,
          }),
          Animated.timing(scaleAnim, {
            toValue: 1,
            duration: 500,
            useNativeDriver: true,
          }),
        ]),
      ).start()
    } else {
      scaleAnim.setValue(1)
    }
  }, [isListening, scaleAnim])

  return (
    <View style={styles.container}>
      <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
        <Pressable
          onPressIn={onPressIn}
          onPressOut={onPressOut}
          onTouchStart={(e) => {
            const { pageY, pageX } = e.nativeEvent
            startYRef.current = pageY
            startXRef.current = pageX
            intentRef.current = false
            if (onSlideCancelIntentChange) onSlideCancelIntentChange(false)
          }}
          onTouchMove={(e) => {
            if (startYRef.current == null || startXRef.current == null) return
            const { pageY, pageX } = e.nativeEvent
            const deltaY = pageY - startYRef.current
            const deltaX = pageX - startXRef.current
            const inBottomCancelZone = pageY > windowHeight - 140
            const intent = inBottomCancelZone || deltaY > 80 || Math.abs(deltaX) > 140
            if (intent !== intentRef.current) {
              intentRef.current = intent
              if (onSlideCancelIntentChange) onSlideCancelIntentChange(intent)
            }
          }}
          onTouchEnd={() => {
            startYRef.current = null
            startXRef.current = null
            if (onSlideCancelIntentChange) onSlideCancelIntentChange(false)
          }}
          disabled={disabled}
          style={[styles.button, disabled && styles.buttonDisabled, isListening && styles.buttonListening]}
          accessibilityLabel="Hold to talk"
          accessibilityRole="button"
        >
          <MaterialIcons name="mic" size={40} color="white" />
        </Pressable>
      </Animated.View>
    </View>
  )
}

export default PttButton;

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    justifyContent: "center",
  },
  button: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: "#007AFF",
    alignItems: "center",
    justifyContent: "center",
    elevation: 5,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3,
  },
  buttonDisabled: {
    backgroundColor: "#CCCCCC",
  },
  buttonListening: {
    backgroundColor: "#FF3B30",
  },
  buttonText: {
    fontSize: 32,
  },
})
