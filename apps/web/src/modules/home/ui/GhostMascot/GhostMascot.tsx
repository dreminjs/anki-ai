import clsx from 'clsx';
import type { MascotAnimationPhase } from '../../models/home.interface';
import styles from './GhostMascot.module.css';

export interface GhostMascotProps {
  phase?: MascotAnimationPhase;
  size?: number;
  className?: string;
}

export function GhostMascot({
  phase = 'idle',
  size = 74,
  className,
}: GhostMascotProps) {
  return (
    <div
      className={clsx(
        styles.wrapper,
        phase === 'erasing' && styles.phaseErasing,
        phase === 'writing' && styles.phaseWriting,
        className,
      )}
      style={{ width: size, height: size }}
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 120 120"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={styles.svg}
      >
        <ellipse
          cx="60"
          cy="111"
          rx="24"
          ry="4"
          className={styles.floatShadow}
        />

        <g className={styles.character}>
          {/* Ghost silhouette */}
          <path
            d="M 26 54 C 26 27 40 15 60 15 C 80 15 94 27 94 54 L 94 92 C 94 98 88 99 83.5 93.5 C 78.5 87.5 73 87.5 68.5 93.5 C 63.5 100 56.5 100 51.5 93.5 C 47 87.5 41.5 87.5 36.5 93.5 C 32 99 26 98 26 92 Z"
            fill="#FFFFFF"
            stroke="#1F2421"
            strokeWidth="3.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Glasses temple arms */}
          <path
            d="M 27 44 L 35.5 46.5 M 84.5 46.5 L 93 44"
            stroke="#1F2421"
            strokeWidth="3.6"
            strokeLinecap="round"
          />

          {/* Glasses lenses */}
          <circle
            cx="46.5"
            cy="48.5"
            r="11.2"
            fill="#FFFFFF"
            stroke="#1F2421"
            strokeWidth="3.6"
          />
          <circle
            cx="73.5"
            cy="48.5"
            r="11.2"
            fill="#FFFFFF"
            stroke="#1F2421"
            strokeWidth="3.6"
          />

          {/* Bridge */}
          <path
            d="M 57.7 47.5 Q 60 45 62.3 47.5"
            stroke="#1F2421"
            strokeWidth="3.6"
            strokeLinecap="round"
          />

          {/* Pupils */}
          <g className={styles.pupils}>
            <circle cx="46.5" cy="49" r="3" fill="#1F2421" />
            <circle cx="73.5" cy="49" r="3" fill="#1F2421" />
          </g>

          {/* Gentle smile */}
          <path
            d="M 55.5 59.5 Q 60 63.5 64.5 59.5"
            stroke="#1F2421"
            strokeWidth="3.4"
            strokeLinecap="round"
          />

          {/* Green pen + paw */}
          <g className={styles.penGroup}>
            <g transform="translate(76 70) rotate(28)">
              {/* Pen clicker */}
              <rect
                x="-2.4"
                y="-19.5"
                width="4.8"
                height="4.5"
                rx="1.8"
                fill="#2E6F5E"
                stroke="#1F2421"
                strokeWidth="2.6"
              />
              {/* Pen pocket clip */}
              <path
                d="M 3.6 -12 C 6.8 -11.5 6.8 -3 4.2 1"
                stroke="#1F2421"
                strokeWidth="2.5"
                strokeLinecap="round"
              />
              {/* Pen barrel */}
              <rect
                x="-3.6"
                y="-15.5"
                width="7.2"
                height="26"
                rx="2.2"
                fill="#2E6F5E"
                stroke="#1F2421"
                strokeWidth="2.8"
              />
              {/* Pen tip cone */}
              <path
                d="M -3.4 10.5 L 0 18.5 L 3.4 10.5 Z"
                fill="#2E6F5E"
                stroke="#1F2421"
                strokeWidth="2.6"
                strokeLinejoin="round"
              />
            </g>

            {/* Ghost hand gripping pen */}
            <path
              d="M 83 71.5 C 74 69 70.5 75.5 77.5 82"
              fill="#FFFFFF"
              stroke="#1F2421"
              strokeWidth="3.4"
              strokeLinecap="round"
            />
          </g>
        </g>
      </svg>
    </div>
  );
}
