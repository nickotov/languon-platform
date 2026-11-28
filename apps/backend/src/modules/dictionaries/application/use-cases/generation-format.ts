import type { DictionaryGenerationInputPayload } from '../../domain/generation';
export const hasGenerationFormat = <
    const TFormats extends
        readonly DictionaryGenerationInputPayload['format'][],
>(
    input: DictionaryGenerationInputPayload,
    formats: TFormats,
): input is Extract<
    DictionaryGenerationInputPayload,
    { format: TFormats[number] }
> => formats.some((format) => format === input.format);
