export type ProcessVoiceInput = {
    audioUri: string 
    mimeType: string 
    clientTs: string 
    context?: Record<string, unknown> 
  }
  
  export type ProcessVoiceResult =
    | {
        kind: "ok"
        transcript: string
      }
    | {
        kind: "clarification"
        prompt: string 
      }
  
  export type ProcessVoiceError = {
    kind: "error"
    code: "NETWORK" | "SERVER"
    message: string 
  }
  
  export type AppState = "idle" | "listening" | "processing" | "result" | "error" | "clarification"
  
  export type Transcript = {
    id: string
    text: string
    timestamp: Date
    followUp?: string 
    audioUri?: string
    isClarification?: boolean
  }
  
  export type AppError = {
    message: string
    code?: string
  }