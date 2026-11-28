import { useDictionaryVisibility } from '../../../../hooks/use-dictionary-visibility';
import { useState, type ChangeEvent } from 'react';
import { BookMarked, Check, Info, Search } from 'lucide-react';

import type { RequestWithTextSession } from '@/fsd/entities/texts';
import { Input } from '@/fsd/shared/ui';
import { useReadingCopy } from '../../../../hooks/use-reading-copy';
import type { CollectController } from '../../../../hooks/use-collect';
import styles from '../../../styles/collect-panel-common.module.css';

export function DictionaryChoices({
    c,
    chosen,
    setChosen,
    requestWithSession,
}: {
    c: Pick<CollectController, 'direction' | 'dictionaries'>;
    chosen: string;
    setChosen: (id: string) => void;
    requestWithSession?: RequestWithTextSession | undefined;
}) {
    const t = useReadingCopy();
    const [from, to] = c.direction;
    const [query, setQuery] = useState('');
    const { hidden } = useDictionaryVisibility(chosen, requestWithSession);

    const normalizedQuery = query.trim().toLocaleLowerCase();
    const matchingDictionaries = c.dictionaries.filter((dictionary) =>
        dictionary.name.toLocaleLowerCase().includes(normalizedQuery),
    );

    function changeQuery(event: ChangeEvent<HTMLInputElement>) {
        setQuery(event.target.value);
    }

    function chooseDictionary(event: ChangeEvent<HTMLInputElement>) {
        setChosen(event.target.value);
    }

    return (
        <>
            {c.dictionaries.length ? (
                <>
                    <strong>{t('texts.collect.choose')}</strong>
                    {c.dictionaries.length > 5 && (
                        <Input
                            type='search'
                            aria-label={t('texts.collect.filter')}
                            placeholder={t('texts.collect.filter')}
                            leadingIcon={<Search size={16} />}
                            value={query}
                            onChange={changeQuery}
                        />
                    )}
                    <div
                        className={styles.choices}
                        role='radiogroup'
                        aria-label={t('texts.collect.choose')}
                    >
                        {matchingDictionaries.map((d) => (
                            <label
                                key={d.id}
                                className={`${styles.choice} ${chosen === d.id ? styles.checked : ''}`}
                            >
                                <input
                                    type='radio'
                                    name='collection-dictionary'
                                    value={d.id}
                                    checked={chosen === d.id}
                                    onChange={chooseDictionary}
                                />
                                <span className={styles.radio} aria-hidden>
                                    {chosen === d.id && <Check size={12} />}
                                </span>
                                <span className={styles.choiceText}>
                                    <strong>{d.name}</strong>
                                    <small>
                                        {t('texts.collect.cards', {
                                            count: d.activeCardCount,
                                        })}
                                    </small>
                                </span>
                                <BookMarked size={16} aria-hidden />
                            </label>
                        ))}
                        {matchingDictionaries.length === 0 && (
                            <p>{t('texts.collect.noMatch', { query })}</p>
                        )}
                    </div>
                </>
            ) : (
                <p className={styles.empty}>
                    {t('texts.collect.empty', { from, to })}
                </p>
            )}
            {hidden && (
                <p className={styles.context}>
                    <Info size={16} aria-hidden />
                    {t('texts.collect.hidden')}
                </p>
            )}
        </>
    );
}
