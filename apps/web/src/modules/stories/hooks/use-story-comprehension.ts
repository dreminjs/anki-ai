import { useEffect, useMemo, useState } from 'react';
import {
  buildAnswerFeedback,
  evaluateOpenAnswer,
} from '../helpers/evaluate-open-answer';
import { calculateQuizGain, MIN_SUBMIT_WORDS } from '../helpers/skill-gain';
import type {
  StoryCheckMode,
  StoryItem,
  StoryReaderPhase,
  StorySkillResult,
} from '../models/stories.interface';

const CHECK_MODES_PRIORITY: StoryCheckMode[] = ['write', 'quiz'];

export function useStoryComprehension(story: StoryItem | null) {
  const [phase, setPhase] = useState<StoryReaderPhase>('reading');
  const [quizIndex, setQuizIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [correctCount, setCorrectCount] = useState(0);
  const [openAnswer, setOpenAnswer] = useState('');
  const [result, setResult] = useState<StorySkillResult | null>(null);
  const [completedModes, setCompletedModes] = useState<StoryCheckMode[]>([]);

  const storyId = story?.id;

  useEffect(() => {
    setPhase('reading');
    setQuizIndex(0);
    setSelectedOption(null);
    setCorrectCount(0);
    setOpenAnswer('');
    setResult(null);
    setCompletedModes([]);
  }, [storyId]);

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [phase]);

  const quiz = story?.quiz ?? [];
  const currentQuestion = quiz[quizIndex] ?? null;

  const evaluation = useMemo(
    () => (story ? evaluateOpenAnswer(openAnswer, story.openPrompt) : null),
    [openAnswer, story],
  );

  const canSubmitAnswer = (evaluation?.wordCount ?? 0) >= MIN_SUBMIT_WORDS;

  const completeWith = (next: StorySkillResult) => {
    setResult(next);
    setCompletedModes((prev) =>
      prev.includes(next.mode) ? prev : [...prev, next.mode],
    );
    setPhase('result');
  };

  const finishReading = () => setPhase('choose');

  const backToReading = () => setPhase('reading');

  const chooseMode = (mode: StoryCheckMode) => {
    if (mode === 'quiz') {
      setQuizIndex(0);
      setSelectedOption(null);
      setCorrectCount(0);
    }
    setPhase(mode);
  };

  const selectOption = (index: number) => {
    if (!currentQuestion || selectedOption !== null) return;

    setSelectedOption(index);
    if (index === currentQuestion.correctIndex) {
      setCorrectCount((count) => count + 1);
    }
  };

  const goToNextQuestion = () => {
    if (quizIndex >= quiz.length - 1) {
      completeWith({
        mode: 'quiz',
        skill: 'reading',
        gain: calculateQuizGain(correctCount),
        maxGain: calculateQuizGain(quiz.length),
        correctCount,
        totalCount: quiz.length,
      });
      return;
    }

    setQuizIndex((index) => index + 1);
    setSelectedOption(null);
  };

  const submitOpenAnswer = () => {
    if (!evaluation || !canSubmitAnswer || !story) return;

    completeWith({
      mode: 'write',
      skill: 'writing',
      gain: evaluation.gain,
      maxGain: evaluation.maxGain,
      wordCount: evaluation.wordCount,
      usedWords: evaluation.usedWords,
      feedback: buildAnswerFeedback(openAnswer, story.openPrompt, evaluation),
    });
  };

  const nextAvailableMode =
    CHECK_MODES_PRIORITY.find((mode) => !completedModes.includes(mode)) ??
    null;

  return {
    phase,
    finishReading,
    backToReading,
    chooseMode,
    quiz: {
      currentQuestion,
      index: quizIndex,
      total: quiz.length,
      selectedOption,
      isLast: quizIndex >= quiz.length - 1,
      selectOption,
      goToNextQuestion,
    },
    write: {
      value: openAnswer,
      setValue: setOpenAnswer,
      evaluation,
      canSubmit: canSubmitAnswer,
      submit: submitOpenAnswer,
    },
    result,
    nextAvailableMode,
  };
}
