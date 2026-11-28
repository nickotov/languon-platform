import type { Context } from 'hono';
import { WorkbookLearningShareAccessSchema } from '@languon/contracts';

/** A partially supplied proof is invalid and must not silently become an owner request. */
export function workbookShareAccess(context: Context) {
    const kind = context.req.header('X-Languon-Share-Kind');
    const locator = context.req.header('X-Languon-Share-Locator');
    const key = context.req.header('X-Languon-Share-Key');

    return kind || locator || key
        ? WorkbookLearningShareAccessSchema.parse({ kind, locator, key })
        : undefined;
}
