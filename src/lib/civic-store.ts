import { useCallback, useEffect, useState } from "react";

import { readIssues, writeIssues, type Issue } from "@/lib/civic-data";

export function useCivicIssues() {
  const [issues, setIssues] = useState<Issue[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setIssues(readIssues());
    setReady(true);
  }, []);

  const saveIssues = useCallback((next: Issue[]) => {
    const saved = writeIssues(next);
    if (saved) setIssues(next);
    return saved;
  }, []);

  return { issues, ready, saveIssues };
}