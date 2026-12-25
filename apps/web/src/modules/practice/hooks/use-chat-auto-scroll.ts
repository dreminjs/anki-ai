import { useEffect, useRef } from 'react';

export function useChatAutoScroll(
  messageCount: number,
  hasActivePrompt: boolean,
) {
  const bottomRef = useRef<HTMLDivElement | null>(null);
  const prevCountRef = useRef(0);

  useEffect(() => {
    if (messageCount !== prevCountRef.current || hasActivePrompt) {
      prevCountRef.current = messageCount;
      bottomRef.current?.scrollIntoView({ behavior: 'auto', block: 'end' });
    }
  }, [messageCount, hasActivePrompt]);

  return bottomRef;
}
