"use client"

/**
 * Main state management hook for PTT app
 */

import { useCallback, useReducer, useRef, useState } from "react"
import { getVoiceApi } from "../api/voiceApi"
import { getAudioService } from "../services/audioService"
import type { AppError, AppState, ProcessVoiceError, ProcessVoiceResult, Transcript } from "../types"

type AppAction =
  | { type: "START_LISTENING"; recordingUri?: string }
  | { type: "STOP_LISTENING" }
  | { type: "START_PROCESSING" }
  | { type: "RECEIVE_RESULT"; result: ProcessVoiceResult; audioUri: string }
  | { type: "RECEIVE_ERROR"; error: AppError }
  | { type: "CANCEL_RECORDING" }
  | { type: "RESET_TO_IDLE" }
  | { type: "CLEAR_TRANSCRIPTS" }

interface AppStateData {
  state: AppState
  transcripts: Transcript[]
  error: AppError | null
  clarificationPrompt: string | null
  currentRecordingUri: string | null
  isFollowUp: boolean
  isRecordingClarification: boolean
}

const initialState: AppStateData = {
  state: "idle",
  transcripts: [],
  error: null,
  clarificationPrompt: null,
  currentRecordingUri: null,
  isFollowUp: false,
  isRecordingClarification: false,
}

function appStateReducer(state: AppStateData, action: AppAction): AppStateData {
  switch (action.type) {
    case "START_LISTENING":
      return {
        ...state,
        state: "listening",
        currentRecordingUri: action.recordingUri || null,
        error: null,
        isRecordingClarification: state.isFollowUp,
      }

    case "STOP_LISTENING":
      return {
        ...state,
        state: "processing",
      }

    case "START_PROCESSING":
      return {
        ...state,
        state: "processing",
      }

    case "RECEIVE_RESULT": {
      const { result, audioUri } = action
      if (result.kind === "ok") {
        const newTranscript: Transcript = {
          id: Date.now().toString(),
          text: result.transcript,
          timestamp: new Date(),
          followUp: state.isFollowUp ? "yes" : undefined,
          audioUri,
        }
        return {
          ...state,
          state: "result",
          transcripts: [newTranscript, ...state.transcripts],
          error: null,
          clarificationPrompt: null,
          isFollowUp: false,
          isRecordingClarification: false,
        }
      } else if (result.kind === "clarification") {
        const clarificationTranscript: Transcript = {
          id: Date.now().toString(),
          text: result.prompt,
          timestamp: new Date(),
          isClarification: true,
        }
        return {
          ...state,
          state: "clarification",
          transcripts: [clarificationTranscript, ...state.transcripts],
          clarificationPrompt: result.prompt,
          error: null,
          isFollowUp: true,
          isRecordingClarification: false,
        }
      }
      return state
    }

    case "RECEIVE_ERROR":
      return {
        ...state,
        state: "error",
        error: action.error,
        clarificationPrompt: null,
        isFollowUp: false,
        isRecordingClarification: false,
      }

    case "CANCEL_RECORDING":
      return {
        ...state,
        state: "idle",
        currentRecordingUri: null,
        error: null,
        isRecordingClarification: false,
      }

    case "RESET_TO_IDLE":
      return {
        ...state,
        state: "idle",
        error: null,
        clarificationPrompt: null,
        currentRecordingUri: null,
        isRecordingClarification: false,
      }

    case "CLEAR_TRANSCRIPTS":
      return {
        ...state,
        transcripts: [],
      }

    default:
      return state
  }
}

export function useAppState() {
  const [appState, dispatch] = useReducer(appStateReducer, initialState)
  const stopTimerRef = useRef<NodeJS.Timeout | null>(null)
  const slideCancelIntentRef = useRef<boolean>(false)
  const [uiCancelIntent, setUiCancelIntent] = useState(false)

  const startListening = useCallback(async () => {
    try {
      const audioService = getAudioService()
      const uri = await audioService.startRecording()
      dispatch({ type: "START_LISTENING", recordingUri: uri ?? undefined })
    } catch (error) {
      console.error("[useAppState] Start listening error:", error)
      dispatch({
        type: "RECEIVE_ERROR",
        error: { message: "Failed to start recording. Check permissions." },
      })
    }
  }, [])

  const stopListening = useCallback(async () => {
    try {
      // Debounce stop to allow a quick cancel tap
      if (stopTimerRef.current) {
        clearTimeout(stopTimerRef.current)
      }
      stopTimerRef.current  = setTimeout(async () => {
        const audioService = getAudioService()

        if (slideCancelIntentRef.current) {
          // Treat as cancel if user dragged to cancel zone
          await audioService.cancelRecording()
          dispatch({ type: "CANCEL_RECORDING" })
          slideCancelIntentRef.current = false
          return
        }

        if (!audioService.isRecording()) {
          console.warn("[useAppState] Recording is not active")
          dispatch({ type: "RESET_TO_IDLE" })
          return
        }

        dispatch({ type: "START_PROCESSING" })

        const audioUri = await audioService.stopRecording()

        if (!audioUri) {
          throw new Error("Failed to get recording URI")
        }

        const voiceApi = getVoiceApi()
        const input = {
          audioUri,
          mimeType: audioService.getAudioMimeType(),
          clientTs: new Date().toISOString(),
          context: appState.isFollowUp ? { isFollowUp: true } : undefined,
        }

        try {
          const result = await voiceApi.processVoice(input)
          dispatch({ type: "RECEIVE_RESULT", result, audioUri })
          await audioService.cleanupOldFiles()
        } catch (apiError) {
          const error = apiError as ProcessVoiceError
          dispatch({
            type: "RECEIVE_ERROR",
            error: {
              message: error.message || "Failed to process audio",
              code: error.code,
            },
          })
        }
      }, 220)
    } catch (error) {
      console.error("[useAppState] Stop listening error:", error)
      dispatch({
        type: "RECEIVE_ERROR",
        error: { message: "Failed to process recording" },
      })
    }
  }, [appState.isFollowUp])

  const cancelRecording = useCallback(async () => {
    try {
      if (stopTimerRef.current) {
        clearTimeout(stopTimerRef.current)
        stopTimerRef.current = null
      }
      slideCancelIntentRef.current = false
      setUiCancelIntent(false)
      const audioService = getAudioService()
      await audioService.cancelRecording()
      dispatch({ type: "CANCEL_RECORDING" })
    } catch (error) {
      console.error("[useAppState] Cancel recording error:", error)
      dispatch({ type: "RESET_TO_IDLE" })
    }
  }, [])

  const setSlideCancelIntent = useCallback((intent: boolean) => {
    slideCancelIntentRef.current = intent
    setUiCancelIntent(intent)
  }, [])

  const respondToClarification = useCallback(async () => {
    // Mark next recording as follow-up
    dispatch({ type: "RESET_TO_IDLE" })
    // Set flag for next recording
    setTimeout(() => {
      dispatch({ type: "START_LISTENING" })
    }, 100)
  }, [])

  const resetToIdle = useCallback(() => {
    dispatch({ type: "RESET_TO_IDLE" })
  }, [])

  const clearTranscripts = useCallback(() => {
    dispatch({ type: "CLEAR_TRANSCRIPTS" })
  }, [])

  const submitClarificationResponse = useCallback(() => {
    // Immediately stop listening and process
    stopListening()
  }, [stopListening])

  return {
    state: appState.state,
    transcripts: appState.transcripts,
    error: appState.error,
    clarificationPrompt: appState.clarificationPrompt,
    currentRecordingUri: appState.currentRecordingUri,
    isFollowUp: appState.isFollowUp,
    isRecordingClarification: appState.isRecordingClarification,
    isCancelIntent: uiCancelIntent,
    // Actions
    startListening,
    stopListening,
    cancelRecording,
    submitClarificationResponse,
    respondToClarification,
    resetToIdle,
    clearTranscripts,
    setSlideCancelIntent,
  }
}

export default useAppState;