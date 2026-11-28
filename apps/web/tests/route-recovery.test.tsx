import { fireEvent, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import RouteError from '../src/app/error';
import Loading from '../src/app/loading';
import { render } from './render';

describe('route recovery', () => {
    it('offers the installed Next retry callback in the active language', () => {
        const retry = vi.fn();
        render(<RouteError retry={retry} />, { locale: 'fr' });
        expect(screen.getByRole('alert')).toHaveTextContent(
            'Impossible d’afficher cette page',
        );

        fireEvent.click(screen.getByRole('button', { name: 'Réessayer' }));
        expect(retry).toHaveBeenCalledOnce();
    });

    it('announces route loading in the current language', () => {
        render(<Loading />, { locale: 'es' });
        expect(screen.getByRole('status')).toHaveTextContent(
            'Cargando la página',
        );
    });
});
