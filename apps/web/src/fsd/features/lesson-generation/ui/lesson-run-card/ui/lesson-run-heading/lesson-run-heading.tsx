import { AudioLines, BookOpen, CheckCircle2, LoaderCircle } from 'lucide-react';
import type { GenerationRunSummary } from '@languon/contracts';
import { useI18n } from '@/fsd/shared/i18n';
import { lessonRunCopy } from '../../../../lib/lesson-run-copy';
import styles from './lesson-run-heading.module.css';

export function LessonRunHeading({
    run,
    title,
    awaitingRecording,
}: {
    run: GenerationRunSummary;
    title: string;
    awaitingRecording: boolean;
}) {
    const { locale } = useI18n();
    const copy = lessonRunCopy(locale);
    const running = run.state === 'running';
    const completed = run.state === 'completed';
    const StateIcon = running
        ? LoaderCircle
        : awaitingRecording
          ? AudioLines
          : completed
            ? CheckCircle2
            : BookOpen;
    const singleTask = run.tasks.length === 1 ? run.tasks[0] : undefined;
    const vocabularyUnits =
        singleTask?.kind === 'vocabulary' && singleTask.totalUnitCount;
    const progress = vocabularyUnits
        ? copy.entryProgress(
              singleTask.completedUnitCount ?? 0,
              vocabularyUnits,
          )
        : copy.progress(run.completedTaskCount, run.totalTaskCount);

    return (
        <header className={styles.header}>
            <span className={styles.emblem}>
                <StateIcon
                    className={running ? styles.spinner : undefined}
                    size={18}
                    aria-hidden
                />
            </span>
            <div className={styles.headings}>
                <h3>{title}</h3>
                {!awaitingRecording && !completed && (
                    <span className={styles.progress} role='status'>
                        {progress}
                    </span>
                )}
                {running && (
                    <progress
                        className={styles.meter}
                        aria-hidden
                        max={vocabularyUnits || run.totalTaskCount}
                        value={
                            vocabularyUnits
                                ? (singleTask.completedUnitCount ?? 0)
                                : run.completedTaskCount
                        }
                    />
                )}
            </div>
        </header>
    );
}
