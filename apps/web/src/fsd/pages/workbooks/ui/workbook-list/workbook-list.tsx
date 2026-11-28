'use client';
import { useState, type FormEvent, type ChangeEvent } from 'react';
import Link from 'next/link';
import { workbookLabels } from '@/fsd/features/workbooks';
import { useI18n } from '@/fsd/shared/i18n';
import { Button, Input, InlineAlert, LoadingState } from '@/fsd/shared/ui';
import { WorkbookResults } from '../workbook-results/workbook-results';
import { useWorkbookList } from '../../hooks/use-workbook-list';
import styles from '../styles/workbook-layout-common.module.css';

export function WorkbookList() {
    const { query, workbooks, creation } = useWorkbookList();
    const { locale, href } = useI18n();
    const labels = workbookLabels(locale);
    const [title, setTitle] = useState('');

    function change(event: ChangeEvent<HTMLInputElement>) {
        setTitle(event.target.value);
    }

    function reload() {
        void query.refetch();
    }

    function create(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        if (!creation.isPending) {
            creation.mutate(title);
        }
    }

    function more() {
        void query.fetchNextPage();
    }

    return (
        <main className={styles.page}>
            <Link href={href('/knowledge')} className={styles.link}>
                {labels.knowledge}
            </Link>
            <header>
                <h1 className={styles.title}>{labels.title}</h1>
                <p>{labels.description}</p>
            </header>
            <form onSubmit={create} className={styles.panel}>
                <Input
                    label={labels.name}
                    value={title}
                    onChange={change}
                    maxLength={200}
                    required
                />
                <Button type='submit' loading={creation.isPending}>
                    {labels.create}
                </Button>
            </form>
            {creation.isError && (
                <InlineAlert tone='error'>{labels.error}</InlineAlert>
            )}
            {query.isPending && <LoadingState>{labels.loading}</LoadingState>}
            {query.isError && !query.isFetchNextPageError && (
                <InlineAlert
                    tone='error'
                    actions={<Button onClick={reload}>{labels.reload}</Button>}
                >
                    {labels.error}
                </InlineAlert>
            )}
            {workbooks && (
                <WorkbookResults
                    workbooks={workbooks}
                    failed={query.isFetchNextPageError}
                    hasMore={query.hasNextPage}
                    loading={query.isFetchingNextPage}
                    onMore={more}
                />
            )}
        </main>
    );
}
