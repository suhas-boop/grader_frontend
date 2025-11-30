"use client";

import React, { useState } from "react";
import {
  generateRubric,
  gradeSubmission,
  parseDocument,
  Exemplar,
  Rubric,
  GradeSubmissionResponse,
} from "../lib/api";

export default function HomePage() {
  const [objective, setObjective] = useState("");
  const [exemplars, setExemplars] = useState<Exemplar[]>([]);
  const [currentExemplarText, setCurrentExemplarText] = useState("");
  const [currentExemplarGrade, setCurrentExemplarGrade] = useState("");
  const [currentExemplarComments, setCurrentExemplarComments] = useState("");
  const [rubric, setRubric] = useState<Rubric | null>(null);

  const [submissionFile, setSubmissionFile] = useState<File | null>(null);
  const [submissionText, setSubmissionText] = useState("");
  const [isParsing, setIsParsing] = useState(false);

  const [isGeneratingRubric, setIsGeneratingRubric] = useState(false);
  const [isGrading, setIsGrading] = useState(false);
  const [gradeResult, setGradeResult] = useState<GradeSubmissionResponse | null>(
    null
  );
  const [error, setError] = useState<string | null>(null);

  const handleAddExemplar = () => {
    if (!currentExemplarText.trim()) return;
    setExemplars((prev) => [
      ...prev,
      {
        text: currentExemplarText,
        grade: currentExemplarGrade || undefined,
        comments: currentExemplarComments || undefined,
      },
    ]);
    setCurrentExemplarText("");
    setCurrentExemplarGrade("");
    setCurrentExemplarComments("");
  };

  const handleGenerateRubric = async () => {
    setError(null);
    setGradeResult(null);
    if (!objective.trim()) {
      setError("Please enter an assignment objective first.");
      return;
    }
    setIsGeneratingRubric(true);
    try {
      const r = await generateRubric({ objective, exemplars });
      setRubric(r);
    } catch (err: any) {
      console.error(err);
      setError("Failed to generate rubric. Check backend logs.");
    } finally {
      setIsGeneratingRubric(false);
    }
  };

  const handleParseSubmission = async () => {
    if (!submissionFile) return;
    setError(null);
    setIsParsing(true);
    try {
      const text = await parseDocument(submissionFile);
      setSubmissionText(text);
    } catch (err: any) {
      console.error(err);
      setError("Failed to parse document. Check backend logs.");
    } finally {
      setIsParsing(false);
    }
  };

  const handleGrade = async () => {
    setError(null);
    setGradeResult(null);
    if (!rubric) {
      setError("You need a rubric first.");
      return;
    }
    if (!submissionText.trim()) {
      setError("No submission text yet. Upload and parse a document first.");
      return;
    }
    setIsGrading(true);
    try {
      const result = await gradeSubmission({
        objective,
        rubric,
        submission_text: submissionText,
      });
      setGradeResult(result);
    } catch (err: any) {
      console.error(err);
      setError("Failed to grade submission. Check backend logs.");
    } finally {
      setIsGrading(false);
    }
  };

  return (
    <main className="min-h-screen bg-slate-50 text-slate-900">
      <div className="max-w-5xl mx-auto py-10 px-4">
        <h1 className="text-3xl font-bold mb-6">Nemotron Grader</h1>

        {error && (
          <div className="mb-4 rounded bg-red-100 text-red-800 px-3 py-2 text-sm">
            {error}
          </div>
        )}

        {/* 1. Assignment objective */}
        <section className="mb-8">
          <h2 className="text-xl font-semibold mb-2">1. Assignment Objective</h2>
          <textarea
            className="w-full border rounded px-3 py-2 min-h-[100px]"
            placeholder="Describe the goal of the assignment..."
            value={objective}
            onChange={(e) => setObjective(e.target.value)}
          />
        </section>

        {/* 2. Exemplars */}
        <section className="mb-8">
          <h2 className="text-xl font-semibold mb-2">
            2. Add Graded Exemplars (optional)
          </h2>
          <div className="grid gap-2 mb-3">
            <textarea
              className="w-full border rounded px-3 py-2 min-h-[80px]"
              placeholder="Paste exemplar text here..."
              value={currentExemplarText}
              onChange={(e) => setCurrentExemplarText(e.target.value)}
            />
            <div className="flex flex-wrap gap-2">
              <input
                className="border rounded px-2 py-1 flex-1 min-w-[120px]"
                placeholder="Grade label (e.g. A, B, C...)"
                value={currentExemplarGrade}
                onChange={(e) => setCurrentExemplarGrade(e.target.value)}
              />
              <input
                className="border rounded px-2 py-1 flex-1 min-w-[160px]"
                placeholder="Instructor comments (optional)"
                value={currentExemplarComments}
                onChange={(e) => setCurrentExemplarComments(e.target.value)}
              />
              <button
                type="button"
                onClick={handleAddExemplar}
                className="px-3 py-1 bg-slate-900 text-white rounded text-sm"
              >
                Add exemplar
              </button>
            </div>
          </div>

          {exemplars.length > 0 && (
            <ul className="space-y-2 text-sm">
              {exemplars.map((ex, idx) => (
                <li key={idx} className="border rounded px-3 py-2 bg-white">
                  <div className="flex justify-between text-xs mb-1">
                    <span className="font-semibold">Exemplar {idx + 1}</span>
                    <span>
                      Grade: {ex.grade || "N/A"} ·{" "}
                      {ex.comments || "No comments"}
                    </span>
                  </div>
                  <p className="whitespace-pre-wrap line-clamp-3">
                    {ex.text}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* 3. Generate rubric */}
        <section className="mb-8">
          <h2 className="text-xl font-semibold mb-2">
            3. Generate Rubric with NIM
          </h2>
          <button
            type="button"
            onClick={handleGenerateRubric}
            disabled={isGeneratingRubric}
            className="px-4 py-2 bg-blue-600 text-white rounded disabled:opacity-60"
          >
            {isGeneratingRubric ? "Generating..." : "Generate rubric"}
          </button>

          {rubric && (
            <div className="mt-4 border rounded bg-white px-4 py-3 text-sm">
              <h3 className="font-semibold mb-2">{rubric.title}</h3>
              <ul className="space-y-3">
                {rubric.criteria.map((c) => (
                  <li key={c.id} className="border rounded px-3 py-2">
                    <div className="flex justify-between mb-1">
                      <span className="font-semibold">{c.name}</span>
                      <span className="text-xs text-slate-500">
                        Weight: {c.weight}
                      </span>
                    </div>
                    <p className="text-xs mb-1">{c.description}</p>
                    <ul className="text-xs list-disc pl-5">
                      {c.levels.map((lvl) => (
                        <li key={lvl.label}>
                          <strong>{lvl.label}:</strong> {lvl.descriptor}
                        </li>
                      ))}
                    </ul>
                  </li>
                ))}
              </ul>
              {rubric.overall_notes && (
                <p className="mt-2 text-xs text-slate-600">
                  Notes: {rubric.overall_notes}
                </p>
              )}
            </div>
          )}
        </section>

        {/* 4. Upload & parse submission */}
        <section className="mb-8">
          <h2 className="text-xl font-semibold mb-2">
            4. Upload Submission (PDF/DOCX) & Parse
          </h2>
          <div className="flex flex-wrap gap-2 items-center mb-2">
            <input
              type="file"
              accept=".pdf,.docx"
              onChange={(e) =>
                setSubmissionFile(e.target.files?.[0] ?? null)
              }
            />
            <button
              type="button"
              onClick={handleParseSubmission}
              disabled={!submissionFile || isParsing}
              className="px-3 py-1 bg-emerald-600 text-white rounded disabled:opacity-60 text-sm"
            >
              {isParsing ? "Parsing..." : "Parse document"}
            </button>
          </div>
          <textarea
            className="w-full border rounded px-3 py-2 min-h-[120px] text-sm"
            placeholder="Parsed submission text will appear here (you can also edit it manually)..."
            value={submissionText}
            onChange={(e) => setSubmissionText(e.target.value)}
          />
        </section>

        {/* 5. Grade */}
        <section className="mb-12">
          <h2 className="text-xl font-semibold mb-2">
            5. Grade Submission
          </h2>
          <button
            type="button"
            onClick={handleGrade}
            disabled={isGrading || !rubric}
            className="px-4 py-2 bg-purple-600 text-white rounded disabled:opacity-60"
          >
            {isGrading ? "Grading..." : "Run grading"}
          </button>

          {gradeResult && (
            <div className="mt-4 border rounded bg-white px-4 py-3 text-sm">
              <h3 className="font-semibold mb-1">
                Overall Score: {gradeResult.overall_score.toFixed(2)} / 10
              </h3>
              <p className="mb-3 text-xs">
                {gradeResult.overall_comment}
              </p>
              <ul className="space-y-2">
                {gradeResult.results.map((r) => (
                  <li
                    key={r.criterion_id}
                    className="border rounded px-3 py-2"
                  >
                    <div className="flex justify-between mb-1">
                      <span className="font-semibold">
                        {r.criterion_id}
                      </span>
                      <span className="text-xs">
                        {r.level_label} · {r.score.toFixed(1)}/10
                      </span>
                    </div>
                    <p className="text-xs whitespace-pre-wrap">
                      {r.explanation}
                    </p>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
