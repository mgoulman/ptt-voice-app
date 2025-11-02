import type { ProcessVoiceError, ProcessVoiceInput, ProcessVoiceResult } from "../types";

export type VoiceApiScenario = "success" | "clarify" | "networkError" | "serverError" | "voiceAnswer"

export interface VoiceApi {
  processVoice(input: ProcessVoiceInput): Promise<ProcessVoiceResult>
}

export class StubVoiceApi implements VoiceApi {
  private clarificationUsed = false

  constructor(private opts?: { delayMs?: number; scenario?: VoiceApiScenario }) {}

  setScenario(scenario: VoiceApiScenario) {
    this.opts = { ...this.opts, scenario }
    if (scenario !== "clarify") {
      this.clarificationUsed = false
    }
  }

  async processVoice(input: ProcessVoiceInput): Promise<ProcessVoiceResult> {
    const delay = this.opts?.delayMs ?? 1000

    await new Promise((r) => setTimeout(r, delay))

    const scenario = this.opts?.scenario ?? "success"

    switch (scenario) {
      case "clarify":
        if (!this.clarificationUsed && !input.context?.isFollowUp) {
          this.clarificationUsed = true
          return {
            kind: "clarification",
            prompt: "What time should I set it for?",
          }
        }
        this.clarificationUsed = false
        return {
          kind: "ok",
          transcript: "Set reminder for 3 PM",
        }

      case "networkError":
        throw {
          kind: "error",
          code: "NETWORK",
          message: "Network error. Please try again.",
        } as ProcessVoiceError

      case "serverError":
        throw {
          kind: "error",
          code: "SERVER",
          message: "Something went wrong. Please try again.",
        } as ProcessVoiceError

      case "voiceAnswer":
        return {
          kind: "ok",
          transcript: "Voice response mode active.",
        }

      case "success":
      default:
        return {
          kind: "ok",
          transcript: "Added 'milk' to your shopping list.",
        }
    }
  }
}

let voiceApiInstance: StubVoiceApi | null = null

export function getVoiceApi(): StubVoiceApi {
  if (!voiceApiInstance) {
    voiceApiInstance = new StubVoiceApi({ delayMs: 1000, scenario: "success" })
  }
  return voiceApiInstance
}

const voiceApi = {
  getVoiceApi,
  VoiceApiScenario: {
    SUCCESS: "success" as const,
    CLARIFY: "clarify" as const,
    NETWORK_ERROR: "networkError" as const,
    SERVER_ERROR: "serverError" as const,
    VOICE_ANSWER: "voiceAnswer" as const
  }
};

export default voiceApi;