"use client";

import { useMemo, useState } from "react";
import { missionOptions } from "@/modules/design-system/data/designSystemContent";

type StepState = "idle" | "running" | "done" | "failed";
type HttpTone = "success" | "warning" | "danger" | "neutral";

type TerminalLine = {
  text: string;
  tone: "info" | "ok" | "warn" | "err";
};

const baseSteps = ["validate", "transaction", "publish", "trigger"] as const;
const missionStateMap = Object.fromEntries(missionOptions.map((option) => [option.value, option.state]));

const wait = (ms: number) => new Promise((resolve) => window.setTimeout(resolve, ms));

export function useMissionCompletedSimulator() {
  const [missionId, setMissionId] = useState<(typeof missionOptions)[number]["value"]>(missionOptions[0].value);
  const [idempotencyKey, setIdempotencyKey] = useState("req-7f9a-1042");
  const [completedBy, setCompletedBy] = useState("usr-pilot-018");
  const [sampleApproved, setSampleApproved] = useState(true);
  const [processedKeys, setProcessedKeys] = useState<string[]>([]);
  const [running, setRunning] = useState(false);
  const [httpStatus, setHttpStatus] = useState({ label: "Esperando", tone: "neutral" as HttpTone });
  const [terminalLines, setTerminalLines] = useState<TerminalLine[]>([
    { text: "$ Ready. Build a request and press “Ejecutar request”.", tone: "info" },
  ]);
  const [stepStates, setStepStates] = useState<Record<string, StepState>>(
    Object.fromEntries(baseSteps.map((step) => [step, "idle"])) as Record<string, StepState>,
  );

  const requestPreview = useMemo(() => {
    const body = {
      missionId,
      completedBy,
      sampleApproved,
    };

    return `POST /mission-completed\nIdempotency-Key: ${idempotencyKey}\nContent-Type: application/json\n\n${JSON.stringify(body, null, 2)}`;
  }, [completedBy, idempotencyKey, missionId, sampleApproved]);

  const setStep = (name: string, state: StepState) => {
    setStepStates((current) => ({ ...current, [name]: state }));
  };

  const pushLine = (text: string, tone: TerminalLine["tone"] = "info") => {
    setTerminalLines((current) => [...current, { text, tone }]);
  };

  const reset = () => {
    setProcessedKeys([]);
    setRunning(false);
    setHttpStatus({ label: "Esperando", tone: "neutral" });
    setTerminalLines([{ text: "$ Simulator reset. Idempotency store cleared.", tone: "info" }]);
    setStepStates(Object.fromEntries(baseSteps.map((step) => [step, "idle"])) as Record<string, StepState>);
  };

  const run = async () => {
    setRunning(true);
    setHttpStatus({ label: "Running", tone: "neutral" });
    setTerminalLines([]);
    setStepStates(Object.fromEntries(baseSteps.map((step) => [step, "idle"])) as Record<string, StepState>);

    const state = missionStateMap[missionId];
    const key = idempotencyKey.trim();

    pushLine(`→ POST /mission-completed  mission=${missionId}`, "info");
    setStep("validate", "running");
    await wait(250);

    if (!key) {
      setStep("validate", "failed");
      pushLine("400 Bad Request · Idempotency-Key is required", "err");
      setHttpStatus({ label: "400", tone: "danger" });
      setRunning(false);
      return;
    }

    if (processedKeys.includes(key)) {
      setStep("validate", "done");
      pushLine(`Idempotency hit · key=${key}`, "warn");
      pushLine("200 OK · previous response returned, no duplicate side effects", "ok");
      setHttpStatus({ label: "200 duplicate", tone: "warning" });
      setRunning(false);
      return;
    }

    if (state === "IN_PROGRESS") {
      setStep("validate", "failed");
      pushLine("409 Conflict · mission is still IN_PROGRESS", "err");
      setHttpStatus({ label: "409", tone: "danger" });
      setRunning(false);
      return;
    }

    if (state === "COMPLETED") {
      setStep("validate", "failed");
      pushLine("409 Conflict · mission was already completed with another key", "err");
      setHttpStatus({ label: "409", tone: "danger" });
      setRunning(false);
      return;
    }

    setStep("validate", "done");
    pushLine("✓ Mission exists and transition READY_TO_COMPLETE → COMPLETED is allowed", "ok");
    setStep("transaction", "running");
    await wait(320);
    pushLine("BEGIN TRANSACTION", "info");
    pushLine("UPDATE mission SET status = COMPLETED", "info");
    pushLine("INSERT audit_log action=MISSION_COMPLETED", "info");
    pushLine("INSERT outbox_event type=MissionCompleted.v1", "info");
    pushLine("COMMIT", "ok");
    setStep("transaction", "done");
    setStep("publish", "running");
    await wait(280);
    pushLine("→ OutboxPublisher: event published to flight.events", "info");
    setStep("publish", "done");
    setStep("trigger", "running");
    await wait(280);

    if (sampleApproved) {
      pushLine("→ ImageAutomationConsumer: workflow queued", "info");
      pushLine("✓ Sample gate satisfied · media ingest may start", "ok");
    } else {
      pushLine("⚠ Image Automation waiting for SampleApproved event", "warn");
    }

    setStep("trigger", "done");
    setProcessedKeys((current) => [...current, key]);
    pushLine("202 Accepted", "ok");
    pushLine(JSON.stringify({ status: "accepted", missionId, imageAutomation: sampleApproved ? "queued" : "waiting_for_sample" }, null, 2), "info");
    setHttpStatus({ label: "202", tone: "success" });
    setRunning(false);
  };

  return {
    completedBy,
    httpStatus,
    idempotencyKey,
    missionId,
    requestPreview,
    running,
    sampleApproved,
    setCompletedBy,
    setIdempotencyKey,
    setMissionId,
    setSampleApproved,
    stepStates,
    terminalLines,
    reset,
    run,
  };
}
