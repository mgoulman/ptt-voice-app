import { Audio } from "expo-av"
import * as FileSystem from "expo-file-system"

export interface AudioServiceOptions {
  onRecordingStatusUpdate?: (status: Audio.RecordingStatus) => void
}

export class AudioService {
  private recording: Audio.Recording | null = null
  private isRecordingActive = false
  private onStatusUpdate?: (status: Audio.RecordingStatus) => void
  private stopInProgress = false

  constructor(opts?: AudioServiceOptions) {
    this.onStatusUpdate = opts?.onRecordingStatusUpdate
  }

  async requestPermission(): Promise<boolean> {
    try {
      const { status } = await Audio.requestPermissionsAsync()
      return status === "granted"
    } catch (error) {
      console.error("[AudioService] Permission request error:", error)
      return false
    }
  }

  async checkPermission(): Promise<boolean> {
    try {
      const { status } = await Audio.getPermissionsAsync()
      return status === "granted"
    } catch (error) {
      console.error("[AudioService] Permission check error:", error)
      return false
    }
  }

  async startRecording(): Promise<string | null> {
    try {
      const hasPermission = await this.checkPermission()
      if (!hasPermission) {
        const granted = await this.requestPermission()
        if (!granted) {
          throw new Error("Microphone permission denied")
        }
      }

      if (this.recording) {
        try {
          await this.stopRecording()
        } catch (err) {
          console.warn("[AudioService] Failed to stop existing recording:", err)
        }
      }

      await Audio.setAudioModeAsync({
        allowsRecordingIOS: true,
        playsInSilentModeIOS: true,
        shouldDuckAndroid: true,
        playThroughEarpieceAndroid: false,
      })

      this.recording = new Audio.Recording()
      try {
        await this.recording.prepareToRecordAsync(Audio.RecordingOptionsPresets.HIGH_QUALITY)
      } catch (prepareError) {
        console.error("[AudioService] Prepare recording error:", prepareError)
        this.recording = null
        throw prepareError
      }

      if (this.onStatusUpdate && this.recording) {
        this.recording.setOnRecordingStatusUpdate(this.onStatusUpdate)
      }

      await this.recording.startAsync()
      this.isRecordingActive = true

      return this.recording.getURI()
    } catch (error) {
      console.error("[AudioService] Start recording error:", error)
      this.recording = null
      this.isRecordingActive = false
      throw error
    }
  }

  async stopRecording(): Promise<string | null> {
    try {
      if (this.stopInProgress) {
        return null
      }

      if (!this.recording) {
        console.warn("[AudioService] No active recording to stop")
        return null
      }

      this.stopInProgress = true
      const current = this.recording
      // Clear shared reference early to avoid races with other callers
      this.recording = null

      try {
        await current.stopAndUnloadAsync()
      } catch (_) {
        // ignore; may already be stopped/unloaded
      }

      const uri = typeof current.getURI === "function" ? current.getURI() : null
      this.isRecordingActive = false
      return uri ?? null
    } catch (error) {
      console.error("[AudioService] Stop recording error:", error)
      this.recording = null
      this.isRecordingActive = false
      return null
    } finally {
      this.stopInProgress = false
    }
  }

  async cancelRecording(): Promise<void> {
    try {
      const current = this.recording
      this.recording = null
      if (current) {
        try {
          await current.stopAndUnloadAsync()
        } catch (_) {
          // already stopped
        }
      }
      this.isRecordingActive = false
    } catch (error) {
      console.error("[AudioService] Cancel recording error:", error)
      this.recording = null
      this.isRecordingActive = false
    }
  }

  getAudioMimeType(): string {
    return "audio/m4a"
  }

  async cleanupOldFiles(): Promise<void> {
    try {
      const cacheDir = (FileSystem as any).cacheDirectory as string | undefined
      if (!cacheDir) return

      const files = await FileSystem.readDirectoryAsync(cacheDir)
      const audioFiles = files.filter((f) => f.match(/\.(m4a|wav|mp3|caf)$/i))

      if (audioFiles.length > 5) {
        const filesToDelete = audioFiles.slice(0, audioFiles.length - 5)
        for (const file of filesToDelete) {
          try {
            await FileSystem.deleteAsync(`${cacheDir}${file}`, { idempotent: true })
          } catch (err) {
            console.warn("[AudioService] Failed to delete old file:", err)
          }
        }
      }
    } catch (error) {
      console.warn("[AudioService] Cleanup error:", error)
    }
  }

  async deleteFile(uri: string): Promise<void> {
    try {
      await FileSystem.deleteAsync(uri, { idempotent: true })
    } catch (error) {
      console.warn("[AudioService] Delete file error:", error)
    }
  }

  isRecording(): boolean {
    return this.isRecordingActive
  }
}

let audioServiceInstance: AudioService | null = null

export function getAudioService(): AudioService {
  if (!audioServiceInstance) {
    audioServiceInstance = new AudioService()
  }
  return audioServiceInstance
}
export const audioService = new AudioService()

export default audioService;