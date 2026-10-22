import { useCallback, useEffect, useState } from "react";

import { readIssues, writeIssues, type Issue } from "@/lib/civic-data";

const listeners = new Set<() => void>();

function emitIssuesChanged() {
  for (const listener of listeners) listener();
}

export function useCivicIssues() {
  const [issues, setIssues] = useState<Issue[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const sync = () => setIssues(readIssues());
    sync();
    setReady(true);
    listeners.add(sync);
    return () => { listeners.delete(sync); };
  }, []);

  const saveIssues = useCallback((next: Issue[]) => {
    const saved = writeIssues(next);
    if (saved) {
      setIssues(next);
      emitIssuesChanged();
    }
    return saved;
  }, []);

  return { issues, ready, saveIssues };
}
