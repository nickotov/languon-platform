'use client';
import { trainingCopy } from './copy';
import { createTrainingAudio } from './ui/training-audio/training-audio';

import { MessageSquareText, RefreshCw } from 'lucide-react';
import componentStyles from './dictionary-training.module.css';
import { DictionaryLanguageTagSchema } from '@languon/contracts';
import { usePreparedPracticeLaunch } from '../../hooks/use-prepared-practice-launch';
import { useEffect, useMemo, useRef, useState } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import {
    createLearningApi,
    TrainingLauncher,
    type TrainingLauncherProps,
} from '@/fsd/features/flashcard-training';
import {
    createSentenceApi,
    useSentenceSetup,
    useSentenceSession,
    useSentenceHistory,
    SentenceSetup,
    SentencePracticeSession,
    useSentencePreparation,
    SentencePreparationChip,
    SentencePreparationSheet,
    type Configuration,
    isSentenceAccessLoss,
} from '@/fsd/features/sentence-training';
import { ModelPreferenceSection } from '@/fsd/features/text-ai-preferences';
import { useI18n } from '@/fsd/shared/i18n';
import { Button, ButtonLink, Dialog, type MenuItem } from '@/fsd/shared/ui';
import { PracticeHistory } from '../practice-history/practice-history';
import { SharedPracticeActions } from '../shared-practice-actions/shared-practice-actions';

/** Pages/widgets compose sibling feature capabilities without private imports. */
export function DictionaryTraining(props: TrainingLauncherProps) {
    const targetKey =
        props.target.kind === 'owner'
            ? `owner:${props.target.dictionaryId}`
            : `shared:${props.target.shareId}:${props.target.shareKey}`;

    return (
        <TrainingComposition
            key={`${props.identity}:${props.signedIn}:${targetKey}`}
            {...props}
        />
    );
}

function TrainingComposition(props: TrainingLauncherProps) {
    const { renderFlashcardAudio, renderSentenceAudio, renderAnswerAudio } =
        createTrainingAudio(props);

    const { locale, href, t } = useI18n();
    const copy = trainingCopy[locale];
    const pathname = usePathname();
    const router = useRouter();
    const search = useSearchParams();
    const root = useRef<HTMLDivElement>(null);
    const dictionaryId =
        props.target.kind === 'owner' ? props.target.dictionaryId : undefined;
    const shareId =
        props.target.kind === 'shared' ? props.target.shareId : undefined;
    const shareKey =
        props.target.kind === 'shared' ? props.target.shareKey : undefined;
    const { api, learningApi } = useMemo(() => {
        const target: TrainingLauncherProps['target'] = dictionaryId
            ? { kind: 'owner', dictionaryId }
            : { kind: 'shared', shareId: shareId!, shareKey: shareKey! };
        const options = {
            target,
            signedIn: props.signedIn,
            requestWithSession: props.requestWithSession,
        };

        return {
            api: createSentenceApi(options),
            learningApi: createLearningApi(options),
        };
    }, [
        dictionaryId,
        shareId,
        shareKey,
        props.signedIn,
        props.requestWithSession,
    ]);

    const [capability, setCapability] = useState<
        'loading' | 'enabled' | 'disabled' | 'error'
    >('loading');
    const [capabilityRevision, setCapabilityRevision] = useState(0);
    const [setupOpen, setSetupOpen] = useState(false);
    const [restartPreparation, setRestartPreparation] = useState(false);
    const [preparationOpen, setPreparationOpen] = useState(false);
    const consumedLaunch = useRef<string | null>(null);
    const [running, setRunning] = useState(false);
    const [fullscreen, setFullscreen] = useState<
        Promise<boolean> | undefined
    >();
    const [historyOpen, setHistoryOpen] = useState(false);
    const [signinOpen, setSigninOpen] = useState(false);
    const [preferencesOpen, setPreferencesOpen] = useState(false);
    const [preferenceDirty, setPreferenceDirty] = useState(false);
    const [confirmPreferenceClose, setConfirmPreferenceClose] = useState(false);
    const afterPreferenceClose = useRef<(() => void) | null>(null);
    const [accessLost, setAccessLost] = useState(false);
    const session = useSentenceSession({ api, identity: props.identity });
    const preparation = useSentencePreparation({
        api,
        identity: `${props.identity.split(':')[0]}:${dictionaryId ? `owner:${dictionaryId}` : `shared:${shareId}`}`,
        enabled: props.signedIn && !accessLost,
    });
    const setup = useSentenceSetup({
        api,
        identity: props.identity,
        initialExplanationLanguage: DictionaryLanguageTagSchema.catch(
            'en',
        ).parse(props.sourceLanguage.code),
        enabled: setupOpen && props.signedIn,
    });
    const exerciseHistory = useSentenceHistory({
        api,
        identity: props.identity,
        enabled: running && !!session.exercise,
        direction: session.configuration?.direction,
        exerciseId: session.exercise?.id,
    });
    const refreshExerciseHistory = exerciseHistory.refresh;
    const accessError = [
        session.error,
        session.referenceError,
        session.progressError,
        setup.error,
        setup.entriesError,
        exerciseHistory.error,
    ].find((error) => error && isSentenceAccessLoss(error));
    const blocked = accessLost || !!accessError;
    const preparedLaunchError = usePreparedPracticeLaunch({
        search,
        enabled: props.signedIn && capability === 'enabled' && !blocked,
        load: api.preparedBatch,
        start: (configuration) =>
            start({
                ...configuration,
                ...(preparation.explanationLanguage
                    ? { explanationLanguage: preparation.explanationLanguage }
                    : {}),
            }),
    });

    useEffect(() => {
        const launch = search.get('practice');
        if (!launch) {
            consumedLaunch.current = null;

            return;
        }

        const intent = `${launch}:${search.get('prep') ?? ''}:${search.get('batch') ?? ''}`;
        if (launch === 'history') {
            if (consumedLaunch.current === intent) {
                return;
            }

            consumedLaunch.current = intent;
            if (!props.signedIn) {
                setSigninOpen(true);
            } else {
                setHistoryOpen(true);
            }

            const remainingSearch = new URLSearchParams(search.toString());
            remainingSearch.delete('practice');
            const nextSearch = remainingSearch.toString();
            const sharedFragment = shareKey ? `#${shareKey}` : '';
            router.replace(
                href(
                    `${pathname}${nextSearch ? `?${nextSearch}` : ''}${sharedFragment}`,
                ),
                { scroll: false },
            );

            return;
        }

        if (
            consumedLaunch.current === intent ||
            capability !== 'enabled' ||
            blocked
        ) {
            return;
        }

        consumedLaunch.current = intent;
        if (!props.signedIn) {
            setSigninOpen(true);
        } else if (launch === 'setup') {
            setSetupOpen(true);
        } else if (launch === 'progress') {
            setPreparationOpen(true);
        }
    }, [
        search,
        capability,
        blocked,
        props.signedIn,
        shareKey,
        router,
        href,
        pathname,
    ]);

    const resetSession = session.reset;
    const invalidateSetup = setup.invalidate;
    const invalidateHistory = exerciseHistory.invalidate;
    useEffect(() => {
        if (!accessError) {
            return;
        }

        setAccessLost(true);
        setSetupOpen(false);
        setHistoryOpen(false);
        setRunning(false);
        setPreferencesOpen(false);
        setConfirmPreferenceClose(false);
        resetSession();
        invalidateSetup();
        invalidateHistory();
    }, [accessError, resetSession, invalidateSetup, invalidateHistory]);

    useEffect(() => {
        if (session.attempt?.id) {
            refreshExerciseHistory();
        }
    }, [session.attempt?.id, refreshExerciseHistory]);

    useEffect(() => {
        let live = true;
        setCapability('loading');
        void api.capabilities().then(
            (result) => {
                if (live) {
                    setCapability(
                        result.sentencesEnabled ? 'enabled' : 'disabled',
                    );
                }
            },
            () => {
                if (live) {
                    setCapability('error');
                }
            },
        );

        return () => {
            live = false;
        };
    }, [api, capabilityRevision]);

    function loseHistoryAccess() {
        setAccessLost(true);
        setHistoryOpen(false);
        setRunning(false);
        setPreferencesOpen(false);
        setConfirmPreferenceClose(false);
        session.reset();
        setup.invalidate();
        exerciseHistory.invalidate();
    }

    function restoreFocus() {
        requestAnimationFrame(() =>
            root.current?.querySelector<HTMLButtonElement>('button')?.focus(),
        );
    }

    function openSetup() {
        if (!props.signedIn) {
            setSigninOpen(true);

            return;
        }

        setRestartPreparation(false);
        setSetupOpen(true);
    }

    function openHistory() {
        setHistoryOpen(true);
    }

    function openLibrary() {
        const capabilityFragment =
            props.target.kind === 'shared' ? `#${props.target.shareKey}` : '';

        router.push(
            href(
                `${pathname.replace(/\/$/, '')}/sentences${capabilityFragment}`,
            ),
        );
    }

    function closePractice() {
        setRunning(false);
        setPreferencesOpen(false);
        session.reset();
        restoreFocus();
    }

    function start(configuration: Configuration, request?: Promise<boolean>) {
        setSetupOpen(false);
        setFullscreen(request);
        setRunning(true);
        void session.start(configuration);
    }

    function closePreferences(afterClose?: () => void) {
        if (preferenceDirty) {
            afterPreferenceClose.current = afterClose ?? null;
            setConfirmPreferenceClose(true);

            return;
        }

        setPreferencesOpen(false);
        afterClose?.();
    }

    function keepPreferenceChoice() {
        afterPreferenceClose.current = null;
        setConfirmPreferenceClose(false);
    }

    function discardPreferenceChoice() {
        setConfirmPreferenceClose(false);
        setPreferencesOpen(false);
        setPreferenceDirty(false);
        const afterClose = afterPreferenceClose.current;
        afterPreferenceClose.current = null;
        afterClose?.();
    }

    const items: MenuItem[] = [
        {
            label:
                capability === 'loading'
                    ? `${copy.sentence} · ${t('training.checking')}`
                    : capability === 'disabled'
                      ? `${copy.sentence} · ${copy.unavailable}`
                      : copy.sentence,
            icon:
                capability === 'error' ? (
                    <RefreshCw className={componentStyles.icon} />
                ) : (
                    <MessageSquareText className={componentStyles.icon} />
                ),
            disabled:
                blocked ||
                capability === 'loading' ||
                capability === 'disabled' ||
                !!props.archived,
            closeOnSelect: capability !== 'error',
            onSelect:
                capability === 'error'
                    ? () => setCapabilityRevision((v) => v + 1)
                    : openSetup,
        },
    ];
    const preferencesContent = (
        <>
            {preferencesOpen && (
                <section
                    className={componentStyles.content}
                    aria-label={copy.preferences}
                >
                    <h3 className={componentStyles.heading}>
                        {copy.preferences}
                    </h3>
                    <ModelPreferenceSection
                        requestWithSession={props.requestWithSession}
                        onDirtyChange={setPreferenceDirty}
                        taskInProgress={session.busy}
                    />
                </section>
            )}
            <Dialog
                open={confirmPreferenceClose}
                onClose={keepPreferenceChoice}
                size='sm'
                title={copy.dirty}
                footer={
                    <>
                        <Button
                            variant='secondary'
                            onClick={keepPreferenceChoice}
                        >
                            {copy.keep}
                        </Button>
                        <Button onClick={discardPreferenceChoice}>
                            {copy.discard}
                        </Button>
                    </>
                }
            >
                <p>{copy.dirty}</p>
            </Dialog>
        </>
    );
    const returnTo = pathname + (search.toString() ? `?${search}` : '');
    const signInHref =
        href(`/login?returnTo=${encodeURIComponent(returnTo)}`) +
        (props.target.kind === 'shared' ? `#${props.target.shareKey}` : '');

    if (blocked) {
        return (
            <div ref={root}>
                {preparedLaunchError ? (
                    <p role='alert' className={componentStyles.error}>
                        {copy.unavailable}
                    </p>
                ) : null}
                <TrainingLauncher
                    {...props}
                    additionalItems={items}
                    renderAudio={renderFlashcardAudio}
                />
                <p className={componentStyles.notice}>{copy.unavailable}</p>
                <ButtonLink href={href('/dictionaries')}>
                    {copy.back}
                </ButtonLink>
            </div>
        );
    }

    function showPreparation() {
        setPreparationOpen(true);
    }

    function closeSetup() {
        setSetupOpen(false);
        setRestartPreparation(false);
        restoreFocus();
    }

    function hidePreparation() {
        setPreparationOpen(false);
    }

    function restartSetup() {
        setPreparationOpen(false);
        setRestartPreparation(true);
        setSetupOpen(true);
    }

    function startPreparedSession(configuration: Configuration) {
        setPreparationOpen(false);
        start(configuration);
    }

    function openAiSettings() {
        router.push(href('/profile?tab=account'));
    }

    function showPreferences() {
        setPreferencesOpen(true);
    }

    function hidePracticeHistory() {
        setHistoryOpen(false);
    }

    function hideSignin() {
        setSigninOpen(false);
    }

    return (
        <div ref={root}>
            {preparedLaunchError ? (
                <p role='alert' className={componentStyles.error}>
                    {copy.unavailable}
                </p>
            ) : null}
            <SentencePreparationChip
                controller={preparation}
                onOpen={showPreparation}
            />
            <div className={componentStyles.actions}>
                <TrainingLauncher
                    {...props}
                    additionalItems={items}
                    renderAudio={renderFlashcardAudio}
                />
                {props.target.kind === 'shared' ? (
                    <SharedPracticeActions
                        signedIn={props.signedIn}
                        sentencesEnabled={capability === 'enabled'}
                        onOpenLibrary={openLibrary}
                        onOpenHistory={openHistory}
                    />
                ) : null}
            </div>
            <SentenceSetup
                controller={setup}
                open={setupOpen}
                onClose={closeSetup}
                onStart={start}
                sourceLanguage={props.sourceLanguage.code}
                targetLanguage={props.targetLanguage.code}
                dictionaryTitle={props.dictionaryTitle}
                preparation={preparation}
                initialPreparationEnabled={
                    restartPreparation || search.get('prep') === '1'
                }
                onViewPreparation={showPreparation}
                onOpenLibrary={openLibrary}
            />
            <SentencePreparationSheet
                controller={preparation}
                open={preparationOpen}
                onClose={hidePreparation}
                onRestartSetup={restartSetup}
                onStart={startPreparedSession}
                dictionaryTitle={props.dictionaryTitle}
                sourceLanguage={props.sourceLanguage.code}
                targetLanguage={props.targetLanguage.code}
                onOpenLibrary={openLibrary}
                onOpenAiSettings={openAiSettings}
            />
            {running && (
                <SentencePracticeSession
                    controller={session}
                    renderAudio={renderSentenceAudio}
                    open={running}
                    dictionaryTitle={props.dictionaryTitle}
                    {...(fullscreen ? { initialFullscreen: fullscreen } : {})}
                    onClose={closePractice}
                    onOpenPreferences={showPreferences}
                    preferencesContent={preferencesContent}
                    preferencesOpen={preferencesOpen}
                    onPreferencesClose={closePreferences}
                    onOpenHistory={openHistory}
                    historyOpen={historyOpen}
                    onHistoryClose={hidePracticeHistory}
                    historyContent={
                        <PracticeHistory
                            renderAnswerAudio={renderAnswerAudio}
                            inline
                            initialTab='sentences'
                            open={historyOpen}
                            onClose={hidePracticeHistory}
                            onAccessLoss={loseHistoryAccess}
                            learningApi={learningApi}
                            sentenceApi={api}
                            identity={props.identity}
                            dictionaryTitle={props.dictionaryTitle}
                            sourceLanguage={props.sourceLanguage.name}
                            targetLanguage={props.targetLanguage.name}
                            sentencesEnabled={capability === 'enabled'}
                        />
                    }
                    previousAttempts={exerciseHistory.attempts.filter(
                        (attempt) => attempt.id !== session.attempt?.id,
                    )}
                    previousAttemptsLoading={exerciseHistory.loading}
                    previousAttemptsError={exerciseHistory.error}
                    onRetryPreviousAttempts={exerciseHistory.refresh}
                />
            )}
            {!running && (
                <PracticeHistory
                    renderAnswerAudio={renderAnswerAudio}
                    open={historyOpen}
                    onClose={hidePracticeHistory}
                    onAccessLoss={loseHistoryAccess}
                    learningApi={learningApi}
                    sentenceApi={api}
                    identity={props.identity}
                    dictionaryTitle={props.dictionaryTitle}
                    sourceLanguage={props.sourceLanguage.name}
                    targetLanguage={props.targetLanguage.name}
                    sentencesEnabled={capability === 'enabled'}
                />
            )}
            <Dialog
                open={signinOpen}
                onClose={hideSignin}
                title={copy.signin}
                footer={
                    <>
                        <Button variant='secondary' onClick={hideSignin}>
                            {copy.back}
                        </Button>
                        <ButtonLink href={signInHref}>{copy.signIn}</ButtonLink>
                    </>
                }
            >
                <p>{copy.signinHelp}</p>
            </Dialog>
        </div>
    );
}
