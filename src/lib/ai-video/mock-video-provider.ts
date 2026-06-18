import type {
  AiVideoGenerationInput,
  AiVideoGenerationJob,
  AiVideoStatusResponse,
} from "@/types/ai-video";
import { AiVideoProviderError } from "./errors";

interface MockVideoJob {
  createdAt: number;
  input: AiVideoGenerationInput;
}

const mockJobs = new Map<string, MockVideoJob>();

function getMockStatus(job: MockVideoJob): AiVideoStatusResponse {
  const elapsedMs = Date.now() - job.createdAt;

  if (elapsedMs < 8_000) {
    return {
      id: "",
      status: "queued",
      progress: 12,
    };
  }

  if (elapsedMs < 18_000) {
    return {
      id: "",
      status: "in_progress",
      progress: 62,
    };
  }

  return {
    id: "",
    status: "completed",
    progress: 100,
  };
}

export function createMockVideo(
  input: AiVideoGenerationInput,
): AiVideoGenerationJob {
  const id = `mock_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;

  mockJobs.set(id, {
    createdAt: Date.now(),
    input,
  });

  return {
    id,
    status: "queued",
    progress: 12,
    mode: input.mode,
    model: input.model,
    size: input.size,
    seconds: input.seconds,
  };
}

export function retrieveMockVideo(id: string): AiVideoGenerationJob {
  const job = mockJobs.get(id);

  if (!job) {
    throw new AiVideoProviderError(
      "not_found",
      "No se encontró el vídeo solicitado.",
      404,
    );
  }

  const status = getMockStatus(job);

  return {
    id,
    status: status.status,
    progress: status.progress,
    mode: job.input.mode,
    model: job.input.model,
    size: job.input.size,
    seconds: job.input.seconds,
  };
}
