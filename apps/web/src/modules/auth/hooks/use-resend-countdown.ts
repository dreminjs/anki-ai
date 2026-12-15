import { useEffect, useMemo, useState } from 'react';

export const useResendCountdown = (resendAvailableAt: number | null) => {
  const [now, setNow] = useState(() => Date.now());

  const remainingSeconds = useMemo(
    () =>
      resendAvailableAt
        ? Math.max(0, Math.ceil((resendAvailableAt - now) / 1000))
        : 0,
    [resendAvailableAt, now],
  );

  useEffect(() => {
    if (!resendAvailableAt || remainingSeconds <= 0) return;
    const interval = window.setInterval(() => {
      setNow(Date.now());
    }, 1000);
    return () => window.clearInterval(interval);
  }, [resendAvailableAt, remainingSeconds]);

  return remainingSeconds;
};
