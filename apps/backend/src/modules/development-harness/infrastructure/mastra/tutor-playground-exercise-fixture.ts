import {
    getExerciseActivity,
    type ExerciseActivityId,
} from '@languon/contracts';
import type { LearningContentTask } from '../../../conversations';
import { exerciseActivitySequence } from '../../../conversations/application/exercise-activity-allocation';
import type { projectExerciseAuthoringSources } from '../../../conversations/infrastructure/ai/exercise-authoring-context';

type SourceProjection = ReturnType<typeof projectExerciseAuthoringSources>;

/** Fixed synthetic examples test the real authoring boundary, not language quality. */
export function playgroundExerciseBlocks(
    task: LearningContentTask,
    projection: SourceProjection,
): unknown[] {
    const selected = projection.tasks.find((item) => item.taskId === task.id);
    if (!selected) {
        throw new Error(
            'The synthetic exercise source projection is unavailable.',
        );
    }

    const sources = projection.blocks.filter((block) =>
        selected.blockIds.includes(block.id),
    );
    const excerpt = projection.excerpts.find(
        (item) => item.id === selected.selections?.[0]?.excerptId,
    )?.text;

    return exerciseActivitySequence(task).map(({ activityId }, index) => {
        const activity = getExerciseActivity(activityId);
        const recording = sources.find(
            (block) =>
                block.type === 'audio' &&
                block.assetId &&
                block.transcript?.segments.length,
        );
        const segment =
            recording?.type === 'audio'
                ? recording.transcript?.segments[0]
                : undefined;

        if (activity.category === 'listening' && !segment) {
            throw new Error(
                'Choose a prepared recording for listening exercises.',
            );
        }

        const vocabulary = sources.find((block) => block.type === 'vocabulary');
        const grammar = sources.find((block) => block.type === 'grammar');
        const reading = sources.find(
            (block) => block.type === 'bilingual-text',
        );
        const entries = vocabulary?.entries ?? [];
        const entry = entries[index % entries.length];
        const words = entries.map((item) => item.term);
        const term = entry?.term ?? 'walk';
        const readingText = reading?.segments[0]?.text ?? excerpt;
        const sentence =
            readingText?.split(/(?<=[.!?])\s+/u)[0]?.slice(0, 400) ?? '';
        const sourceBindings =
            activity.category === 'listening'
                ? [
                      {
                          kind: 'audio',
                          blockId: recording!.id,
                          segmentIds: [segment!.id],
                      },
                  ]
                : activity.category === 'vocabulary'
                  ? [
                        {
                            kind: 'vocabulary',
                            blockId: vocabulary!.id,
                            entryIds:
                                activityId === 'V07'
                                    ? entries.map((item) => item.id)
                                    : [entry!.id],
                        },
                    ]
                  : activity.category === 'grammar'
                    ? [{ kind: 'grammar', blockId: grammar!.id }]
                    : reading
                      ? [
                            {
                                kind: 'text',
                                blockId: reading.id,
                                segmentIds: [reading.segments[0]!.id],
                            },
                        ]
                      : [{ kind: 'text-selection' }];
        const scenario = exerciseScenario(
            activityId,
            term,
            entry?.definition ?? entry?.translation,
            words,
            activity.category === 'listening' ? segment!.text : sentence,
        );

        const vocabularyCue =
            words.length && activityId !== 'V01'
                ? ` Source vocabulary: ${words.join(', ')}.`
                : '';
        const common = {
            activityId,
            sourceBindings,
            objective: activity.locales.en.description,
            question: `${scenario.question}${vocabularyCue} (Synthetic item ${index + 1}.)`,
            explanation: 'The selected synthetic source supports the answer.',
        };

        if (activityId === 'L02') {
            return common;
        }

        if (activityId === 'R03') {
            return {
                ...common,
                correctRole: 'true',
                reasons: {
                    true: 'The passage explicitly includes this statement.',
                    false: 'The passage agrees with the statement.',
                    'not-stated': 'The passage provides direct evidence.',
                },
            };
        }

        if (activity.format === 'multiple-choice') {
            return {
                ...common,
                correct: {
                    text: scenario.answer,
                    explanation: common.explanation,
                },
                distractors: scenario.distractors!.map((text) => ({
                    text,
                    explanation:
                        'This alternative does not match the selected material.',
                })),
            };
        }

        const rubric = {
            'task-completion': 'Complete the stated synthetic task.',
            meaning: 'Preserve the meaning of the selected synthetic material.',
            ...(activity.category === 'reading'
                ? {
                      evidence:
                          'Support the response using the selected passage.',
                  }
                : activity.category === 'grammar' ||
                    activity.category === 'vocabulary'
                  ? {
                        'target-use':
                            'Use the selected word or grammar rule accurately.',
                    }
                  : {}),
        };

        if (activity.format === 'fill-in-the-blank') {
            return {
                ...common,
                referenceAnswer: scenario.answer,
                parts: [
                    ...(scenario.beforeGap
                        ? [{ kind: 'text', text: scenario.beforeGap }]
                        : []),
                    {
                        kind: 'gap',
                        acceptedAnswers: [scenario.answer],
                        explanation: common.explanation,
                    },
                    { kind: 'text', text: scenario.afterGap ?? '.' },
                ],
                ...(activity.checkingPolicy === 'prepared-key'
                    ? {}
                    : { rubric }),
            };
        }

        return {
            ...common,
            rubric,
            ...(activity.checkingPolicy === 'hybrid'
                ? { acceptedAnswers: [scenario.answer] }
                : { referenceAnswer: scenario.answer }),
        };
    });
}

function exerciseScenario(
    id: ExerciseActivityId,
    term: string,
    sense: string | undefined,
    words: string[],
    sentence: string,
): {
    question: string;
    answer: string;
    distractors?: string[];
    beforeGap?: string;
    afterGap?: string;
} {
    switch (id) {
        case 'L01':
            return {
                question: 'Which statement did you hear?',
                answer: sentence,
                distractors: [
                    'A train is delayed.',
                    'The concert is tomorrow.',
                ],
            };
        case 'L02':
            return {
                question: 'Write the utterance you hear.',
                answer: sentence,
            };
        case 'L04': {
            const word = sentence.match(/^[^\s]+/u)?.[0] ?? '';

            return {
                question: 'Fill in the missing spoken expression.',
                answer: word,
                afterGap: sentence.slice(word.length),
            };
        }

        case 'V01':
            return {
                question:
                    'Recall the selected source word from its position and meaning.',
                answer: term,
            };
        case 'V02':
            return {
                question: `Which source meaning belongs to “${term}”?`,
                answer: sense!,
                distractors: ['An unrelated synthetic meaning.'],
            };
        case 'V03':
            return {
                question: 'Complete the sentence using a selected source word.',
                answer: term,
                beforeGap: 'The selected learning topic is ',
            };
        case 'V05':
            return {
                question: 'Complete this source-based word pair.',
                answer: term,
                beforeGap: 'Study the ',
            };
        case 'V06':
            return {
                question: `Complete the phrase with the dictionary form of “${term}”.`,
                answer: term,
                beforeGap: 'We study the ',
            };
        case 'V07':
            return {
                question: `Use these selected source words in a sentence: ${words.join(', ')}.`,
                answer: `We study ${words.join(', ')}.`,
            };
        case 'G01':
            return {
                question:
                    'Choose the form that agrees with I in this repeated-action example.',
                answer: 'walk',
                distractors: ['walks'],
            };
        case 'G02':
            return {
                question: 'Complete the repeated-action example using walk.',
                answer: 'walk',
                beforeGap: 'I ',
                afterGap: ' every day.',
            };
        case 'G03':
            return {
                question:
                    'Rewrite “I go for walks daily” using the source grammar.',
                answer: 'I walk every day.',
            };
        case 'G04':
            return {
                question: 'Correct the agreement error: “I walks every day.”',
                answer: 'I walk every day.',
            };
        case 'G06':
            return {
                question:
                    'What does “I walk every day” mean in the selected grammar example?',
                answer: 'A repeated action.',
                distractors: ['One completed event.'],
            };
        case 'G07':
            return {
                question:
                    'Describe a daily habit using the selected grammar rule.',
                answer: 'I walk every day.',
            };
        case 'R01':
            return {
                question:
                    'Choose a source-supported statement describing this synthetic reading.',
                answer: sentence,
                distractors: ['No source event is described.'],
            };
        case 'R02':
            return {
                question: 'Which detail is explicitly stated in this source?',
                answer: sentence,
                distractors: ['The passage contains no factual detail.'],
            };
        case 'R03':
            return {
                question: `True, false or not stated: the source includes this statement: ${sentence}`,
                answer: 'True',
            };
        case 'R04':
            return {
                question:
                    'Explain one fact stated in the source in your own words.',
                answer: sentence,
            };
        case 'R08': {
            const [first = '', ...rest] = sentence.split(/\s+/u);

            return {
                question: 'Complete this source-based summary cue.',
                answer: first,
                beforeGap: 'The source starts with: ',
                afterGap: ` ${rest.join(' ')}`,
            };
        }

        case 'R09':
            return {
                question: 'Summarize the selected reading.',
                answer: sentence,
            };
        case 'W01':
            return {
                question:
                    'Translate the meaning of the selected source sentence. This deterministic example does not assess translation quality.',
                answer: sentence,
            };
    }
}
