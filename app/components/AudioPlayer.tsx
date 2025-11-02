import React, { useEffect, useRef, useState } from "react"
import { StyleSheet, Text, View } from "react-native"
import { Audio } from "expo-av"
import { MaterialIcons } from "@expo/vector-icons"

interface AudioPlayerProps {
  audioUri: string
  onPlaybackComplete?: () => void
}

export function AudioPlayer({ audioUri, onPlaybackComplete }: AudioPlayerProps) {
  const [showIndicator, setShowIndicator] = useState(true)
  const soundRef = useRef<Audio.Sound | null>(null)

  useEffect(() => {
    playAudio()
    return () => {
      cleanup()
    }
  }, [audioUri])

  const playAudio = async () => {
    try {
      await cleanup()
      setShowIndicator(true)
      
      const { sound } = await Audio.Sound.createAsync(
        { uri: audioUri },
        { shouldPlay: true }
      )
      
      soundRef.current = sound

      sound.setOnPlaybackStatusUpdate((status) => {
        if (status.isLoaded && status.didJustFinish) {
          setShowIndicator(false)
          if (onPlaybackComplete) {
            onPlaybackComplete()
          }
        }
      })
    } catch (error) {
      console.error("[AudioPlayer] Failed to play audio:", error)
      setShowIndicator(false)
    }
  }

  const cleanup = async () => {
    if (soundRef.current) {
      try {
        await soundRef.current.unloadAsync()
      } catch (e) {
        // ignore
      }
      soundRef.current = null
    }
  }

  if (!showIndicator) {
    return null
  }

  return (
    <View style={styles.container}>
      <MaterialIcons name="volume-up" size={18} color="#007AFF" />
      <Text style={styles.playingText}>Playing...</Text>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: "#F0F7FF",
    borderRadius: 8,
    borderLeftWidth: 3,
    borderLeftColor: "#007AFF",
  },
  playingText: {
    fontSize: 13,
    color: "#007AFF",
    fontWeight: "500",
    marginLeft: 8,
  },
});

export default AudioPlayer;