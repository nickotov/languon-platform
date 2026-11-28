'use client';

import { useSyncExternalStore } from 'react';
import { RouteRecovery } from '@/fsd/pages/route-recovery';
import {
    defaultLocale,
    localeCookieName,
    preferredLocale,
} from '@/fsd/shared/i18n/config';
import { themeCookieName, preferredTheme } from '@/fsd/shared/theme/theme';
import './globals.css';

function cookie(name: string) {
    const prefix = name + '=';

    return document.cookie
        .split('; ')
        .find((part) => part.startsWith(prefix))
        ?.slice(prefix.length);
}

function preferredBrowserLocale() {
    return preferredLocale(
        cookie(localeCookieName),
        navigator.languages.join(','),
    );
}

function preferredBrowserTheme() {
    return preferredTheme(cookie(themeCookieName));
}

const subscribe = () => () => {};
const serverLocale = () => defaultLocale;
const serverTheme = () => 'system' as const;

export default function GlobalError({ retry }: { retry(): void }) {
    const locale = useSyncExternalStore(
        subscribe,
        preferredBrowserLocale,
        serverLocale,
    );
    const theme = useSyncExternalStore(
        subscribe,
        preferredBrowserTheme,
        serverTheme,
    );

    return (
        <html lang={locale} data-theme={theme}>
            <head>
                <title>Languon</title>
            </head>
            <body>
                <RouteRecovery locale={locale} retry={retry} />
            </body>
        </html>
    );
}
