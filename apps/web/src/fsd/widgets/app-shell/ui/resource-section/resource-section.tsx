import { ChevronRight, Plus } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useId } from 'react';
import { useI18n } from '@/fsd/shared/i18n';
import { CollapsiblePanel, Tooltip } from '@/fsd/shared/ui';
import type { AppShellState } from '../../hooks/use-app-shell-state';
import { isRouteWithin } from '../../lib/is-route-within';
import {
    currentResourceId,
    type NavigationSection,
} from '../../lib/navigation-sections';
import { useShellNavigation } from '../../model/navigation-context';
import { ResourceList } from '../resource-list/resource-list';
import styles from './resource-section.module.css';

export function ResourceSection({
    section,
    shell,
    touch,
    onNavigate,
}: {
    section: NavigationSection;
    shell: AppShellState;
    touch: boolean;
    onNavigate?: (() => void) | undefined;
}) {
    const { href, t } = useI18n();
    const pathname = usePathname();
    const { create, order } = useShellNavigation();
    const id = useId();
    const expanded = shell.preferences.sections[section.kind] ?? true;
    const currentId = currentResourceId(section.kind, pathname);
    const childActive =
        expanded && currentId && order[section.kind]?.includes(currentId);
    const active = isRouteWithin(pathname, section.path) && !childActive;
    const location = pathname === section.path ? 'page' : 'location';
    const rowClass = [
        styles.row,
        touch ? styles.touch : '',
        active ? styles.active : '',
    ]
        .filter(Boolean)
        .join(' ');
    const disclosureLabel = `${t(expanded ? 'shell.hideRecent' : 'shell.showRecent')}: ${t(section.label)}`;
    function toggle() {
        shell.toggleSection(section.kind);
    }

    function createResource() {
        onNavigate?.();
        create(section.kind);
    }

    return (
        <li>
            <div className={rowClass}>
                <Tooltip
                    content={disclosureLabel}
                    desktopOnly
                    triggerClassName={styles.iconTooltipTrigger}
                >
                    <button
                        aria-controls={id}
                        aria-expanded={expanded}
                        aria-label={disclosureLabel}
                        className={styles.disclosure}
                        onClick={toggle}
                        type='button'
                    >
                        <ChevronRight
                            aria-hidden
                            className={
                                expanded ? styles.openChevron : undefined
                            }
                            size={16}
                        />
                    </button>
                </Tooltip>
                <Link
                    aria-current={active ? location : undefined}
                    className={styles.link}
                    href={href(section.path)}
                    {...(onNavigate ? { onClick: onNavigate } : {})}
                >
                    <span>{t(section.label)}</span>
                </Link>
                <Tooltip
                    content={t(section.createLabel)}
                    desktopOnly
                    triggerClassName={styles.iconTooltipTrigger}
                >
                    <button
                        aria-label={t(section.createLabel)}
                        className={styles.create}
                        onClick={createResource}
                        type='button'
                    >
                        <Plus aria-hidden size={16} />
                    </button>
                </Tooltip>
            </div>
            <CollapsiblePanel open={expanded} id={id} lazy>
                <ResourceList
                    enabled={expanded}
                    onNavigate={onNavigate}
                    section={section}
                    touch={touch}
                />
            </CollapsiblePanel>
        </li>
    );
}
