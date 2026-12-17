import { useEffect, useState } from "react";

export async function requestPortfolio(view, signal, body) {
  const response = await fetch("/api/portfolio?view=" + view, {
    ...body && {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    },
    signal: AbortSignal.any([signal, AbortSignal.timeout(10000)]),
  });
  if (!response.ok) throw new Error("Portfolio request failed");
  return response.json();
}

export function usePortfolio(view) {
  const [attempt, setAttempt] = useState(0);
  const [failed, setFailed] = useState(false);
  const [data, setData] = useState(null);

  useEffect(() => {
    const controller = new AbortController();
    requestPortfolio(view, controller.signal)
      .then(value => {
        if (!controller.signal.aborted) setData(value);
      })
      .catch(() => {
        if (!controller.signal.aborted) setFailed(true);
      });
    return () => controller.abort();
  }, [attempt, view]);

  function retry() {
    setFailed(false);
    setAttempt(value => value + 1);
  }
  return { data, failed, retry };
}
