import { useCallback, useEffect, useRef, useState } from "react";

type UseUnsavedChangesGuardProps = {
  enabled: boolean;
  onDiscardChanges: () => void;
  onSaveChanges: () => Promise<void>;
  formatSaveError: (error: unknown) => string;
};

type PendingAction = (() => void) | null;

export function useUnsavedChangesGuard({ enabled, formatSaveError, onDiscardChanges, onSaveChanges }: UseUnsavedChangesGuardProps) {
  const pendingActionRef = useRef<PendingAction>(null);
  const historyGuardInsertedRef = useRef(false);
  const allowNextPopStateRef = useRef(false);
  const [open, setOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const requestConfirmation = useCallback(
    (action: () => void) => {
      if (!enabled) {
        action();
        return;
      }

      pendingActionRef.current = action;
      setError(null);
      setOpen(true);
    },
    [enabled],
  );

  const runPendingAction = useCallback(() => {
    const pendingAction = pendingActionRef.current;
    pendingActionRef.current = null;
    setOpen(false);
    setError(null);
    pendingAction?.();
  }, []);

  const discardAndContinue = useCallback(() => {
    onDiscardChanges();
    runPendingAction();
  }, [onDiscardChanges, runPendingAction]);

  const saveAndContinue = useCallback(async () => {
    setSaving(true);
    setError(null);

    try {
      await onSaveChanges();
      runPendingAction();
    } catch (saveError) {
      setError(formatSaveError(saveError));
    } finally {
      setSaving(false);
    }
  }, [formatSaveError, onSaveChanges, runPendingAction]);

  useEffect(() => {
    if (!enabled) {
      return;
    }

    const handleBeforeUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = "";
    };

    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [enabled]);

  useEffect(() => {
    if (!enabled) {
      return;
    }

    const handleClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
        return;
      }

      const target = event.target instanceof Element ? event.target.closest("a[href]") : null;
      if (!(target instanceof HTMLAnchorElement)) {
        return;
      }

      if (target.target && target.target !== "_self") {
        return;
      }

      const currentUrl = new URL(window.location.href);
      const nextUrl = new URL(target.href, currentUrl);

      if (currentUrl.pathname === nextUrl.pathname && currentUrl.search === nextUrl.search && currentUrl.hash === nextUrl.hash) {
        return;
      }

      event.preventDefault();
      requestConfirmation(() => {
        window.location.assign(nextUrl.toString());
      });
    };

    document.addEventListener("click", handleClick, true);
    return () => document.removeEventListener("click", handleClick, true);
  }, [enabled, requestConfirmation]);

  useEffect(() => {
    if (!enabled) {
      historyGuardInsertedRef.current = false;
      return;
    }

    if (!historyGuardInsertedRef.current) {
      window.history.pushState({ inflightAccessUnsavedGuard: true }, "", window.location.href);
      historyGuardInsertedRef.current = true;
    }

    const handlePopState = () => {
      if (allowNextPopStateRef.current) {
        allowNextPopStateRef.current = false;
        return;
      }

      window.history.pushState({ inflightAccessUnsavedGuard: true }, "", window.location.href);
      requestConfirmation(() => {
        allowNextPopStateRef.current = true;
        window.history.back();
      });
    };

    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, [enabled, requestConfirmation]);

  return {
    requestConfirmation,
    dialogProps: {
      open,
      saving,
      error,
      onOpenChange: setOpen,
      onContinueEditing: () => setOpen(false),
      onDiscardChanges: discardAndContinue,
      onSaveAndContinue: () => void saveAndContinue(),
    },
  };
}
