import { useEffect, useState } from 'react';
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
  className?: string;
}

export function SpeakButton({
  text,
  languageCode,
  ariaLabel,
  size = 'md',
  className,
}: SpeakButtonProps) {
  const [isSpeaking, setIsSpeaking] = useState(false);

  useEffect(() => () => stopSpeaking(), []);

  if (!isSpeechSupported() || !text.trim()) {
    return null;
  }

  const handleClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    event.stopPropagation();

    if (isSpeaking) {
      stopSpeaking();
      setIsSpeaking(false);
      return;
    }

    const started = speakText(text, languageCode, {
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
