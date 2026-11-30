/** Reveal the first invalid field after the editor has rendered its validation result. */
export function focusExerciseError(form: HTMLFormElement | null): boolean {
    if (!form) {
        return false;
    }

    const target =
        form.querySelector<HTMLElement>(
            '[aria-invalid="true"]:enabled, :invalid:enabled',
        ) ?? form.querySelector<HTMLElement>('[role="alert"]');

    if (!target) {
        return false;
    }

    for (
        let section = target.closest('details');
        section && form.contains(section);
        section = section.parentElement?.closest('details') ?? null
    ) {
        section.open = true;
    }

    if (target.matches('[role="alert"]')) {
        target.tabIndex = -1;
    }

    target.focus();

    return true;
}
