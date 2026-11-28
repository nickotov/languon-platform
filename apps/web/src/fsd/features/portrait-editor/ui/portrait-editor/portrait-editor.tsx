'use client';
import type { PortraitItems } from '@languon/contracts';
import { useI18n, type Locale } from '@/fsd/shared/i18n';
import { GOALS, NEEDS, INTERESTS } from '../../lib/options';
import { labels } from '../../lib/copy';
import { EditorSection } from '../editor-controls';
import { LanguagesEditor } from '../languages-editor/languages-editor';
import {
    StyleFields,
    PreferenceField,
    type PreferenceKey,
} from '../preference-fields';
import styles from '../styles/common-common.module.css';
import { ListSection } from '../list-section/list-section';
import { ExplanationSection } from '../explanation-section/explanation-section';
import { ConfirmedNotesEditor } from '../confirmed-notes-editor/confirmed-notes-editor';
export function PortraitEditor({
    items,
    onChange,
    disabled = false,
    locale: requestedLocale,
}: {
    items: PortraitItems;
    onChange: (items: PortraitItems) => void;
    disabled?: boolean;
    locale?: Locale;
}) {
    const { locale: interfaceLocale } = useI18n();
    const locale = requestedLocale ?? interfaceLocale;
    const text = labels[locale];
    const styleCount = [
        items.tone,
        items.detail,
        items.wording,
        items.approach,
    ].filter(Boolean).length;

    function handleLanguages(languages: PortraitItems['languages']) {
        onChange({ ...items, languages });
    }

    function handleAge(field: PreferenceKey, value: string) {
        const next = { ...items };
        if (value) {
            Object.assign(next, { [field]: value });
        } else {
            delete next[field];
        }

        onChange(next);
    }

    const languageDescription = text.languagesDescription;
    const explanationDescription = text.explanationDescription;
    const needsDescription = text.accommodationsDescription;
    const optionalDescription = text.interestsDescription;

    return (
        <div className={styles.stack}>
            <EditorSection
                title={text.languages}
                description={languageDescription}
                count={items.languages.length}
                locale={locale}
            >
                <LanguagesEditor
                    languages={items.languages}
                    onChange={handleLanguages}
                    locale={locale}
                    disabled={disabled}
                />
            </EditorSection>
            <ExplanationSection
                items={items}
                onChange={onChange}
                locale={locale}
                description={explanationDescription}
                disabled={disabled}
            />
            <EditorSection
                title={text.goals}
                count={items.goals.length}
                locale={locale}
            >
                <ListSection
                    field='goals'
                    items={items}
                    onChange={onChange}
                    options={GOALS}
                    locale={locale}
                    disabled={disabled}
                />
            </EditorSection>
            <EditorSection
                title={text.style}
                description={text.styleDescription}
                count={styleCount}
                locale={locale}
            >
                <StyleFields
                    items={items}
                    onChange={onChange}
                    locale={locale}
                    disabled={disabled}
                />
            </EditorSection>
            <EditorSection
                title={text.accommodations}
                description={needsDescription}
                count={items.accommodations.length}
                locale={locale}
            >
                <ListSection
                    field='accommodations'
                    items={items}
                    onChange={onChange}
                    options={NEEDS}
                    locale={locale}
                    disabled={disabled}
                />
            </EditorSection>
            <EditorSection
                title={text.interestsAndAge}
                optional
                description={optionalDescription}
                count={
                    items.hobbies.length +
                    Number(
                        Boolean(
                            items.ageRange &&
                            items.ageRange !== 'prefer-not-to-say',
                        ),
                    )
                }
                locale={locale}
            >
                <ListSection
                    field='hobbies'
                    items={items}
                    onChange={onChange}
                    options={INTERESTS}
                    locale={locale}
                    disabled={disabled}
                />
                <PreferenceField
                    field='ageRange'
                    value={items.ageRange}
                    onChange={handleAge}
                    locale={locale}
                    disabled={disabled}
                />
            </EditorSection>
            <ConfirmedNotesEditor
                items={items}
                onChange={onChange}
                locale={locale}
                disabled={disabled}
            />
        </div>
    );
}
