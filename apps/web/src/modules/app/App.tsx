const COLOR_TOKENS = [
  { name: '--color-surface', label: 'Warm Oat' },
  { name: '--color-surface-container-low', label: 'Container Low' },
  { name: '--color-surface-container', label: 'Stone' },
  { name: '--color-surface-container-high', label: 'Border / High' },
  { name: '--color-primary', label: 'Deep Matcha' },
  { name: '--color-primary-container', label: 'Mint' },
  { name: '--color-accent-honey', label: 'Warm Honey' },
  { name: '--color-on-surface', label: 'Graphite' },
  { name: '--color-on-surface-variant', label: 'Secondary' },
  { name: '--color-text-muted', label: 'Muted' },
];

export function App() {
  return (
    <main
      style={{
        maxWidth: 680,
        margin: '0 auto',
        padding: '32px 20px',
        display: 'grid',
        gap: 24,
      }}
    >
      <section style={{ display: 'grid', gap: 10 }}>
        <h1
          style={{
            margin: 0,
            fontFamily: 'var(--font-display)',
            fontSize: 36,
            fontWeight: 700,
            letterSpacing: '-0.02em',
          }}
        >
          Matcha &amp; Warm Oat — Anki AI
        </h1>
        <p
          style={{
            margin: 0,
            fontFamily: 'var(--font-display)',
            fontSize: 22,
            fontWeight: 600,
            color: 'var(--color-on-surface-variant)',
          }}
        >
          Проверка заголовка Fraunces / кириллица (fallback Georgia)
        </p>
        <p style={{ margin: 0, fontSize: 16, lineHeight: 1.5 }}>
          Plus Jakarta Sans (EN): Build your vocabulary with spaced repetition.
        </p>
        <p
          style={{
            margin: 0,
            fontSize: 16,
            lineHeight: 1.5,
            color: 'var(--color-on-surface-variant)',
          }}
        >
          Inter (RU): Изучай новые слова каждый день в спокойном темпе.
        </p>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <span
            style={{
              fontFamily: 'var(--font-mono)',
              fontSize: 13,
              fontWeight: 500,
              padding: '4px 10px',
              borderRadius: 'var(--radius-full)',
              background: 'var(--color-primary-container)',
              color: 'var(--color-on-primary-container)',
            }}
          >
            B1 → B2
          </span>
          <span
            style={{
              fontFamily: 'var(--font-mono)',
              fontSize: 13,
              padding: '4px 10px',
              borderRadius: 'var(--radius-full)',
              background: 'var(--color-surface-container)',
              color: 'var(--color-on-surface-variant)',
            }}
          >
            142 / 300 слов
          </span>
        </div>
      </section>

      <section
        style={{
          background: 'var(--color-surface-container-lowest)',
          border: '1px solid var(--color-outline-variant)',
          borderRadius: 'var(--radius-lg)',
          boxShadow: 'var(--shadow-card)',
          padding: 20,
          display: 'grid',
          gap: 14,
        }}
      >
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <button
            type="button"
            style={{
              background: 'var(--color-primary)',
              color: 'var(--color-on-primary)',
              border: 'none',
              borderRadius: 'var(--radius-md)',
              boxShadow: 'var(--shadow-button)',
              padding: '10px 18px',
              fontFamily: 'var(--font-sans)',
              fontWeight: 600,
              fontSize: 14,
              cursor: 'pointer',
            }}
          >
            Primary Button
          </button>
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              background: 'var(--color-accent-honey)',
              color: '#ffffff',
              borderRadius: 'var(--radius-md)',
              padding: '10px 14px',
              fontFamily: 'var(--font-mono)',
              fontWeight: 500,
              fontSize: 13,
            }}
          >
            ★ Streak 7
          </span>
        </div>

        <input
          type="text"
          placeholder="Плейсхолдер инпута (--color-text-muted)"
          style={{
            background: 'var(--color-surface-container-low)',
            border: '1px solid var(--color-outline)',
            borderRadius: 'var(--radius-md)',
            padding: '10px 14px',
            fontFamily: 'var(--font-sans)',
            fontSize: 14,
            color: 'var(--color-on-surface)',
          }}
        />
      </section>

      <section
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))',
          gap: 12,
        }}
      >
        {COLOR_TOKENS.map(({ name, label }) => (
          <div
            key={name}
            style={{
              background: 'var(--color-surface-container-lowest)',
              border: '1px solid var(--color-outline-variant)',
              borderRadius: 'var(--radius-md)',
              padding: 10,
              display: 'grid',
              gap: 8,
            }}
          >
            <div
              style={{
                height: 44,
                borderRadius: 'var(--radius-sm)',
                background: `var(${name})`,
                border: '1px solid var(--color-outline-variant)',
              }}
            />
            <div style={{ display: 'grid', gap: 2 }}>
              <span style={{ fontSize: 13, fontWeight: 600 }}>{label}</span>
              <code
                style={{
                  fontFamily: 'var(--font-mono)',
                  fontSize: 11,
                  color: 'var(--color-text-muted)',
                }}
              >
                {name}
              </code>
            </div>
          </div>
        ))}
      </section>
    </main>
  );
}
