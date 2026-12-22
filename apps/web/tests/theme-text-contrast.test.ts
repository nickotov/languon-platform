import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import postcss from 'postcss';
import { expect, it } from 'vitest';

function luminance(hex: string) {
    const values = [1, 3, 5].map((offset) => {
        const channel = parseInt(hex.slice(offset, offset + 2), 16) / 255;

        return channel <= 0.04045
            ? channel / 12.92
            : ((channel + 0.055) / 1.055) ** 2.4;
    });

    return values[0]! * 0.2126 + values[1]! * 0.7152 + values[2]! * 0.0722;
}

function resolveColor(colors: Map<string, string>, name: string) {
    const seen = new Set<string>();
    while (!seen.has(name)) {
        seen.add(name);
        const value = colors.get(name);
        if (value && /^#[a-f0-9]{6}$/i.test(value)) {
            return luminance(value);
        }

        const alias = value?.match(/^var\((--[\w-]+)\)$/)?.[1];
        if (!alias) {
            throw new Error('Unresolved color ' + name);
        }

        name = alias;
    }

    throw new Error('Circular color ' + name);
}

it('rejects missing and circular aliases and detects insufficient contrast', () => {
    const colors = new Map([['--muted', 'var(--base)']]);
    expect(() => resolveColor(colors, '--muted')).toThrow('Unresolved');
    colors.set('--base', 'var(--muted)');
    expect(() => resolveColor(colors, '--muted')).toThrow('Circular');
    colors.set('--base', '#eeeeee');
    expect(
        (luminance('#ffffff') + 0.05) /
            (resolveColor(colors, '--muted') + 0.05),
    ).toBeLessThan(4.5);
});

it('keeps small supporting text legible on all default light surfaces', () => {
    const css = postcss.parse(
        readFileSync(resolve('src/app/globals.css'), 'utf8'),
    );
    const colors = new Map<string, string>();
    css.walkRules(':root', (rule) => {
        if (rule.parent !== css) {
            return;
        }

        rule.walkDecls((declaration) => {
            colors.set(declaration.prop, declaration.value);
        });
    });

    const text = resolveColor(colors, '--text-tertiary');
    for (const surface of [
        'canvas',
        'surface',
        'subtle',
        'elevated',
        'assistant',
    ]) {
        const background = resolveColor(colors, '--background-' + surface);
        expect(
            (background + 0.05) / (text + 0.05),
            surface,
        ).toBeGreaterThanOrEqual(4.5);
    }
});
