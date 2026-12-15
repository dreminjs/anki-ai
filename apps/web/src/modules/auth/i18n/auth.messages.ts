export const authResources = {
  ru: {
    login: {
      loading: 'Выполняем вход...',
      success: 'Вы успешно вошли в аккаунт',
      errorTitle: 'Ошибка входа',
      errorFallback: 'Не удалось войти. Проверьте данные и попробуйте снова.',
    },
    register: {
      loading: 'Создаём аккаунт...',
      success: 'Аккаунт создан! Проверьте почту для подтверждения.',
      errorTitle: 'Ошибка регистрации',
      errorFallback: 'Не удалось зарегистрироваться. Попробуйте снова.',
    },
    confirmEmail: {
      loading: 'Подтверждаем почту...',
      success: 'Почта успешно подтверждена!',
      errorTitle: 'Ошибка подтверждения',
      errorFallback: 'Неверный или просроченный код подтверждения.',
    },
    logout: {
      loading: 'Выходим из аккаунта...',
      success: 'Вы вышли из аккаунта',
      errorTitle: 'Ошибка выхода',
      errorFallback: 'Не удалось выйти из аккаунта. Попробуйте снова.',
    },
  },
  en: {
    login: {
      loading: 'Signing in...',
      success: 'You have successfully signed in',
      errorTitle: 'Sign-in error',
      errorFallback: 'Failed to sign in. Check your credentials and try again.',
    },
    register: {
      loading: 'Creating account...',
      success: 'Account created! Check your email to confirm it.',
      errorTitle: 'Registration error',
      errorFallback: 'Failed to register. Please try again.',
    },
    confirmEmail: {
      loading: 'Confirming email...',
      success: 'Email confirmed successfully!',
      errorTitle: 'Confirmation error',
      errorFallback: 'Invalid or expired verification code.',
    },
    logout: {
      loading: 'Signing out...',
      success: 'You have signed out',
      errorTitle: 'Sign-out error',
      errorFallback: 'Failed to sign out. Please try again.',
    },
  },
  de: {
    login: {
      loading: 'Anmeldung läuft...',
      success: 'Du hast dich erfolgreich angemeldet',
      errorTitle: 'Anmeldefehler',
      errorFallback:
        'Anmeldung fehlgeschlagen. Überprüfe deine Daten und versuche es erneut.',
    },
    register: {
      loading: 'Konto wird erstellt...',
      success: 'Konto erstellt! Prüfe deine E-Mails zur Bestätigung.',
      errorTitle: 'Registrierungsfehler',
      errorFallback:
        'Registrierung fehlgeschlagen. Bitte versuche es erneut.',
    },
    confirmEmail: {
      loading: 'E-Mail wird bestätigt...',
      success: 'E-Mail erfolgreich bestätigt!',
      errorTitle: 'Bestätigungsfehler',
      errorFallback: 'Ungültiger oder abgelaufener Bestätigungscode.',
    },
    logout: {
      loading: 'Abmeldung läuft...',
      success: 'Du wurdest abgemeldet',
      errorTitle: 'Abmeldefehler',
      errorFallback: 'Abmeldung fehlgeschlagen. Bitte versuche es erneut.',
    },
  },
} as const;
