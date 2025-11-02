"use client"

import { Audio } from "expo-av"
import { useEffect, useRef, useState } from "react"
import { StyleSheet, Text, View } from "react-native"
import { SafeAreaView } from "react-native-safe-area-context"
import { getVoiceApi, type VoiceApiScenario } from "./app/api/voiceApi"
import { ErrorBanner } from "./app/components/ErrorBanner"
import { ListeningOverlay } from "./app/components/ListeningOverlay"
import { PttButton } from "./app/components/PttButton"
import { ScenarioSelector } from "./app/components/ScenarioSelector"
import { TranscriptList } from "./app/components/TranscriptList"
import { useAppState } from "./app/hooks/useAppState"

export default function App() {
  const appState = useAppState()
  const [recordingTime, setRecordingTime] = useState(0)
  const [scenario, setScenario] = useState<VoiceApiScenario>("success")
  const audioFileIndexRef = useRef(0)
  const lastPlayedTranscriptIdRef = useRef<string | null>(null)
  const currentSoundRef = useRef<Audio.Sound | null>(null)
  const prevStateRef = useRef<string>("idle")

  useEffect(() => {
    let interval: NodeJS.Timeout
    if (appState.state === "listening") {
      interval = setInterval(() => {
        setRecordingTime((t) => t + 100)
      }, 100)
    } else {
      setRecordingTime(0)
    }
    return () => clearInterval(interval)
  }, [appState.state])

  // Play audio when voiceAnswer scenario is active and result is received
  useEffect(() => {
    const latestTranscript = appState.transcripts[0]
    const justTransitionedToResult = prevStateRef.current !== "result" && appState.state === "result"
    
    if (
      scenario === "voiceAnswer" &&
      justTransitionedToResult &&
      latestTranscript &&
      latestTranscript.id !== lastPlayedTranscriptIdRef.current
    ) {
      lastPlayedTranscriptIdRef.current = latestTranscript.id
      
      const playAudio = async () => {
        try {
          // Stop any currently playing sound
          if (currentSoundRef.current) {
            try {
              await currentSoundRef.current.stopAsync()
              await currentSoundRef.current.unloadAsync()
            } catch (e) {
              // ignore errors from cleanup
            }
            currentSoundRef.current = null
          }

          // Alternate between the two audio files
          const audioFile = audioFileIndexRef.current % 2 === 0
            ? require("./assets/audio/audiofile1.mp3")
            : require("./assets/audio/audiofile2.mp3")
          
          audioFileIndexRef.current += 1

          await Audio.setAudioModeAsync({
            allowsRecordingIOS: false,
            playsInSilentModeIOS: true,
            shouldDuckAndroid: true,
            playThroughEarpieceAndroid: false,
          })

          const { sound } = await Audio.Sound.createAsync(audioFile)
          currentSoundRef.current = sound
          
          await sound.playAsync()

          sound.setOnPlaybackStatusUpdate((status) => {
            if (status.isLoaded && (status as any).didJustFinish) {
              sound.unloadAsync().catch(() => {})
              currentSoundRef.current = null
            }
          })
        } catch (error) {
          console.error("[App] Failed to play audio:", error)
          currentSoundRef.current = null
        }
      }

      playAudio()
    }
    
    prevStateRef.current = appState.state
  }, [scenario, appState.state, appState.transcripts.length])

  const handleScenarioChange = (newScenario: VoiceApiScenario) => {
    if (newScenario !== scenario) {
      // Clear transcripts when switching scenarios
      appState.clearTranscripts()
      lastPlayedTranscriptIdRef.current = null
      audioFileIndexRef.current = 0
    }
    setScenario(newScenario)
    const voiceApi = getVoiceApi()
    voiceApi.setScenario(newScenario)
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.title}>Voice PTT</Text>
          <Text style={styles.subtitle}>Press & hold to record</Text>
        </View>

        <View style={styles.scenarioSelectorContainer}>
          <ScenarioSelector currentScenario={scenario} onScenarioChange={handleScenarioChange} />
        </View>

        <View style={styles.mainContent} pointerEvents="box-none">
          {appState.state === "error" && appState.error && (
            <ErrorBanner error={appState.error} onRetry={appState.resetToIdle} />
          )}
        </View>

        <View 
          style={[styles.buttonContainer, appState.state === "listening" && styles.buttonContainerHidden]}
        >
          <PttButton
            onPressIn={appState.startListening}
            onPressOut={appState.stopListening}
            disabled={appState.state === "processing" || appState.state === "error"}
            isListening={appState.state === "listening"}
            onSlideCancelIntentChange={appState.setSlideCancelIntent}
          />

          {appState.state === "processing" && <Text style={styles.processingText}>Processing audio...</Text>}
        </View>

        <View style={styles.transcriptContainer}>
          <TranscriptList
            transcripts={appState.transcripts}
            onClear={appState.transcripts.length > 0 ? appState.clearTranscripts : undefined}
            scenario={scenario}
            onRespondToClarification={() => {
              setRecordingTime(0)
              appState.startListening()
            }}
          />
        </View>

        {appState.state === "listening" && (
          <ListeningOverlay
            recordingTime={recordingTime}
            onCancel={appState.cancelRecording}
            isCancelIntent={appState.isCancelIntent}
            isRecordingClarification={appState.isRecordingClarification}
            onSubmit={appState.submitClarificationResponse}
          />
        )}
      </View>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },
  container: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },
  header: {
    paddingHorizontal: 16,
    paddingVertical: 20,
    borderBottomWidth: 1,
    borderBottomColor: "#F0F0F0",
    backgroundColor: "white",
  },
  title: {
    fontSize: 28,
    fontWeight: "700",
    color: "#000",
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 14,
    color: "#666",
  },
  scenarioSelectorContainer: {
    zIndex: 20,
    elevation: 20,
  },
  mainContent: {
    flex: 1,
    zIndex: 15,
    elevation: 15,
  },
  buttonContainer: {
    position: "absolute",
    left: 0,
    right: 0,
    top: 200,
    bottom: 280,
    alignItems: "center",
    justifyContent: "center",
    zIndex: 5,
    elevation: 5,
  },
  buttonContainerHidden: {
    opacity: 0,
  },
  transcriptContainer: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    maxHeight: 280,
  },
  processingText: {
    marginTop: 12,
    fontSize: 14,
    color: "#666",
    fontWeight: "500",
  },
})