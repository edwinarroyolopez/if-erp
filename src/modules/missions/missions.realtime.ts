"use client";

import { useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { getPublicEnv } from "@/config/env";
import { missionKeys, notificationKeys } from "@/lib/react-query/query-keys";
import { sessionStore } from "@/stores/session.store";

type MissionRealtimeEvent = {
  eventType: string;
  resourceType: string;
  resourceId: string;
  organizationId: string;
};

export function useMissionRealtime(organizationId: string, enabled: boolean) {
  const queryClient = useQueryClient();

  useEffect(() => {
    if (!enabled || !organizationId) return;
    const accessToken = sessionStore.getState().accessToken;
    if (!accessToken) return;
    const controller = new AbortController();
    const baseUrl = getPublicEnv().NEXT_PUBLIC_API_BASE_URL.replace(/\/+$/, "");

    void fetch(`${baseUrl}/api/v1/realtime/events`, {
      headers: { Authorization: `Bearer ${accessToken}` },
      credentials: "include",
      signal: controller.signal,
    })
      .then(async (response) => {
        if (!response.body || !response.ok) return;
        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        let buffer = "";
        while (!controller.signal.aborted) {
          const { value, done } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });
          const chunks = buffer.split("\n\n");
          buffer = chunks.pop() ?? "";
          for (const chunk of chunks) {
            const dataLine = chunk.split("\n").find((line) => line.startsWith("data:"));
            if (!dataLine) continue;
            try {
              const event = JSON.parse(dataLine.slice(5).trim()) as MissionRealtimeEvent;
              if (event.organizationId !== organizationId || event.resourceType !== "MISSION") continue;
              void queryClient.invalidateQueries({ queryKey: missionKeys.all });
              void queryClient.invalidateQueries({ queryKey: missionKeys.detail(event.resourceId) });
              void queryClient.invalidateQueries({ queryKey: notificationKeys.list(organizationId) });
            } catch {
              // Ignore malformed keepalive or partial SSE chunks.
            }
          }
        }
      })
      .catch(() => {
        // Realtime is a delivery hint. REST remains the source of truth.
      });

    return () => controller.abort();
  }, [enabled, organizationId, queryClient]);
}
