import { useEffect, useId, useState } from 'react';
import clsx from 'clsx';
import {
  isSpeechSupported,
  speakText,
  stopSpeaking,
} from '../../helpers/speak-text';
import volumeIcon from './volume.svg';
import styles from './SpeakButton.module.css';

export interface SpeakButtonProps {
  text: string;
  languageCode: string;
  ariaLabel: string;
  size?: 'sm' | 'md';
  rate?: number;
  className?: string;
}

export function SpeakButton({
  text,
  languageCode,
  ariaLabel,
  size = 'md',
  rate,
  className,
}: SpeakButtonProps) {
  const ownerId = useId();
  const [isSpeaking, setIsSpeaking] = useState(false);

  useEffect(() => () => stopSpeaking(ownerId), [ownerId]);

  if (!isSpeechSupported() || !text.trim()) {
    return null;
  }

  const handleClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    event.stopPropagation();

    if (isSpeaking) {
      stopSpeaking(ownerId);
      setIsSpeaking(false);
      return;
    }

    const started = speakText(text, languageCode, {
      ownerId,
      rate,
      onEnd: () => setIsSpeaking(false),
      onError: () => setIsSpeaking(false),
    });

    if (started) {
      setIsSpeaking(true);
    }
  };

  return (
    <button
      type="button"
      className={clsx(
        styles.button,
        size === 'sm' && styles.buttonSm,
        isSpeaking && styles.buttonActive,
        className,
      )}
      aria-label={ariaLabel}
      aria-pressed={isSpeaking}
      onClick={handleClick}
    >
      <img
        src={volumeIcon}
        alt=""
        width={size === 'sm' ? 14 : 16}
        height={size === 'sm' ? 14 : 16}
        aria-hidden="true"
      />
    </button>
  );
}
