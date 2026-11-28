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

it('keeps small supporting text legible on all default light surfaces', () => {
    const css = postcss.parse(
        readFileSync(resolve('src/app/globals.css'), 'utf8'),
    );
    const colors = new Map<string, number>();
    css.walkRules(':root', (rule) => {
        if (rule.parent !== css) {
            return;
        }

        rule.walkDecls((declaration) => {
            if (/^#[a-f0-9]{6}$/i.test(declaration.value)) {
                colors.set(declaration.prop, luminance(declaration.value));
            }
        });
    });

    const text = colors.get('--text-tertiary')!;
    for (const surface of [
        'canvas',
        'surface',
        'subtle',
        'elevated',
        'assistant',
    ]) {
        const background = colors.get('--background-' + surface)!;
        expect(
            (background + 0.05) / (text + 0.05),
            surface,
        ).toBeGreaterThanOrEqual(4.5);
    }
});
