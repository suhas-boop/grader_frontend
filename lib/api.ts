// grader_frontend/lib/api.ts
import axios from "axios";

const API_BASE =
  process.env.NEXT_PUBLIC_API_BASE || "http://localhost:8000";

export interface Exemplar {
  text: string;
  grade?: string;
  comments?: string;
}

export interface RubricCriterionLevel {
  label: string;
  descriptor: string;
}

export interface RubricCriterion {
  id: string;
  name: string;
  description: string;
  weight: number;
  levels: RubricCriterionLevel[];
}

export interface Rubric {
  title: string;
  criteria: RubricCriterion[];
  overall_notes?: string;
}

export interface RubricGenerateRequest {
  objective: string;
  exemplars: Exemplar[];
}

export interface RubricGenerateResponse {
  rubric: Rubric;
  raw_model_output?: any;
}

export interface GradeCriterionResult {
  criterion_id: string;
  level_label: string;
  score: number;
  explanation: string;
}

export interface GradeSubmissionRequest {
  objective: string;
  rubric: Rubric;
  submission_text: string;
}

export interface GradeSubmissionResponse {
  results: GradeCriterionResult[];
  overall_score: number;
  overall_comment: string;
  raw_model_output?: any;
}

export async function generateRubric(
  payload: RubricGenerateRequest
): Promise<Rubric> {
  const res = await axios.post<RubricGenerateResponse>(
    `${API_BASE}/rubric/generate`,
    payload
  );
  return res.data.rubric;
}

export async function gradeSubmission(
  payload: GradeSubmissionRequest
): Promise<GradeSubmissionResponse> {
  const res = await axios.post<GradeSubmissionResponse>(
    `${API_BASE}/grade`,
    payload
  );
  return res.data;
}

export async function parseDocument(file: File): Promise<string> {
  const formData = new FormData();
  formData.append("file", file);

  const res = await axios.post<{ text: string }>(
    `${API_BASE}/parse-document`,
    formData,
    {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    }
  );

  return res.data.text;
}
