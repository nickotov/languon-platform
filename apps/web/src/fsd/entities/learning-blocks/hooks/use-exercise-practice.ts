import { useEffect, useRef, useState, type ChangeEvent } from 'react';
import type { LearningBlockViewProps } from '../types';

/** Hydrate a private saved attempt once without overwriting an answer being edited. */
export function useExercisePractice({
    learnerState: saved,
    practiceResetVersion: resetVersion = 0,
}: Pick<LearningBlockViewProps, 'learnerState' | 'practiceResetVersion'>) {
    const edited = useRef(false);
    const [answer, setAnswer] = useState(
        typeof saved?.answer === 'string' ? saved.answer : '',
    );
    const [gaps, setGaps] = useState<Record<string, string>>(
        typeof saved?.answer === 'object' ? saved.answer : {},
    );
    const [revealed, setRevealed] = useState(saved?.revealed ?? false);
    const [hintVisible, setHintVisible] = useState(false);
    const [preparedResult, setPreparedResult] = useState<boolean>();
    const [preparedChecked, setPreparedChecked] = useState(false);
    const [attempted, setAttempted] = useState(saved?.attempted ?? false);

    const [lastReset, setLastReset] = useState(resetVersion);
    if (lastReset !== resetVersion) {
        setLastReset(resetVersion);
        clearDraft();
        edited.current = false;
        setAttempted(false);
    }

    useEffect(() => {
        if (edited.current || !saved) {
            return;
        }

        setAnswer(typeof saved.answer === 'string' ? saved.answer : '');
        setGaps(typeof saved.answer === 'object' ? saved.answer : {});
        setRevealed(saved.revealed);
        setAttempted(saved.attempted);
    }, [saved]);

    function handleAnswer(
        event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
    ) {
        edited.current = true;
        setAnswer(event.target.value);
        setPreparedResult(undefined);
        setPreparedChecked(false);
    }

    function handleGap(event: ChangeEvent<HTMLInputElement>) {
        edited.current = true;
        setGaps({ ...gaps, [event.target.name]: event.target.value });
        setPreparedResult(undefined);
        setPreparedChecked(false);
    }

    function setAnswerRevealed(value: boolean) {
        edited.current = true;
        setRevealed(value);
    }

    function toggleHint() {
        setHintVisible((visible) => !visible);
    }

    function clearDraft() {
        setAnswer('');
        setGaps({});
        setRevealed(false);
        setHintVisible(false);
        setPreparedResult(undefined);
        setPreparedChecked(false);
    }

    function retry() {
        edited.current = true;
        clearDraft();
        setAttempted(
            (previous) => saved !== undefined && (previous || saved.attempted),
        );
    }

    function markAttempted() {
        edited.current = true;
        setAttempted(true);
    }

    function completePreparedCheck(result: boolean | undefined) {
        setPreparedResult(result);
        setPreparedChecked(true);
    }

    return {
        answer,
        gaps,
        revealed,
        hintVisible,
        preparedResult,
        preparedChecked,
        attempted,
        markAttempted,
        completePreparedCheck,
        handleAnswer,
        handleGap,
        setAnswerRevealed,
        toggleHint,
        retry,
    };
}
