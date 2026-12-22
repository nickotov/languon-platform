import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { resolve } from 'node:path';
import { describe, it, expect } from 'vitest';
import {
    checkSliceEntries,
    checkSliceStructure,
    componentRevision,
    checkStoryCoverage,
    missingComponentStories,
    verifiedCompositionComponents,
} from '../scripts/web-ui-contract';

const root = resolve('/fixture/web');
const path = (file: string) => resolve(root, 'src', file);

describe('web UI contracts', () => {
    it('withdraws composition credit when its verified story state is renamed', () => {
        const folder = mkdtempSync(resolve(tmpdir(), 'languon-named-story-'));
        const source = 'answer.tsx';
        const story = 'quiz.stories.tsx';
        const files = new Set([
            resolve(folder, source),
            resolve(folder, story),
        ]);
        const compositions = { [`${story}#Answered`]: [source] };
        try {
            writeFileSync(
                resolve(folder, story),
                "export const Answered = { args: { answer: 'Paris' } };",
            );

            expect([
                ...verifiedCompositionComponents(files, folder, compositions),
            ]).toEqual([source]);

            writeFileSync(resolve(folder, story), 'export const Empty = {};');
            expect([
                ...verifiedCompositionComponents(files, folder, compositions),
            ]).toEqual([]);
        } finally {
            rmSync(folder, { recursive: true, force: true });
        }
    });

    it('checks cross-slice imports, re-exports and lazy loads through aliases and relative paths', () => {
        expect(
            checkSliceEntries(
                path('app/knowledge/page.tsx'),
                "import { KnowledgeLibraryPage } from '@/fsd/pages/knowledge/library';",
                root,
            ),
        ).toEqual([]);

        const file = path('fsd/pages/home/ui/home.tsx');
        expect(
            checkSliceEntries(
                file,
                `
            import { Card } from '@/fsd/entities/card';
            export { Home } from './home/home';
            import { examples } from '@/fsd/entities/learning-blocks/examples';
        `,
                root,
            ),
        ).toEqual([]);

        expect(
            checkSliceEntries(
                file,
                `
            import { Card } from '@/fsd/entities/card/ui/card';
            export { Quiz } from '../../../features/quiz/model/quiz';
            const load = () => import('@/fsd/pages/login/ui/login');
        `,
                root,
            ),
        ).toHaveLength(3);
    });

    it('requires an index per slice and keeps hooks in their owning folder', () => {
        const seen = new Set(
            [
                'fsd/pages/quiz/ui/use-score.ts',
                'fsd/features/practice/index.ts',
                'fsd/features/practice/hooks/use-score.ts',
            ].map(path),
        );

        expect(checkSliceStructure(seen, root)).toEqual([
            'src/fsd/pages/quiz/ui/use-score.ts: place stateful hooks in an owning hooks folder.',
            'src/fsd/pages/quiz: add the slice index.ts.',
        ]);
    });

    it('requires named event handlers in application JSX', () => {
        const file = path('fsd/features/quiz/ui/quiz/quiz.tsx');
        expect(
            checkSliceEntries(file, '<button onClick={() => save()} />', root),
        ).toEqual(['Name the onClick handler outside JSX.']);

        expect(
            checkSliceEntries(file, '<button onClick={save} />', root),
        ).toEqual([]);
    });

    it('requires coverage when the source or its imported styles change at an existing path', () => {
        const folder = mkdtempSync(resolve(tmpdir(), 'languon-story-check-'));
        const file = 'score.tsx';
        const source =
            "import styles from './score.module.css'; export const Score = () => <p className={styles.root}>Score</p>;";

        try {
            writeFileSync(resolve(folder, file), source);
            writeFileSync(
                resolve(folder, 'score.module.css'),
                '.root { display: grid; }',
            );

            const revision = (path: string) => componentRevision(path, folder);
            const baseline = { [file]: revision(file) };
            expect(checkStoryCoverage([file], baseline, revision)).toEqual([]);
            expect(checkStoryCoverage([file], {}, revision)).toHaveLength(1);
            expect(checkStoryCoverage([], baseline, revision)[0]).toContain(
                'remove the resolved',
            );

            writeFileSync(
                resolve(folder, file),
                source.replace('>Score<', '>Results<'),
            );

            expect(checkStoryCoverage([file], baseline, revision)[0]).toContain(
                'add a colocated',
            );

            writeFileSync(resolve(folder, file), source);
            writeFileSync(
                resolve(folder, 'score.module.css'),
                '.root { display: flex; }',
            );

            expect(checkStoryCoverage([file], baseline, revision)[0]).toContain(
                'add a colocated',
            );
        } finally {
            rmSync(folder, { recursive: true, force: true });
        }
    });

    it('requires an explicit named owner before a parent story can cover a private component', () => {
        const files = new Set(
            [
                'fsd/features/quiz/ui/quiz/quiz.tsx',
                'fsd/features/quiz/ui/quiz/quiz.stories.tsx',
                'fsd/features/quiz/ui/quiz/ui/answer/answer.tsx',
                'fsd/features/quiz/ui/score/score.tsx',
            ].map(path),
        );

        expect(missingComponentStories(files, root)).toEqual([
            'src/fsd/features/quiz/ui/quiz/ui/answer/answer.tsx',
            'src/fsd/features/quiz/ui/score/score.tsx',
        ]);
    });
});
