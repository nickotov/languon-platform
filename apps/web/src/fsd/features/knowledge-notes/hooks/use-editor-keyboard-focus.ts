import { useEffect } from 'react';
import type { Editor } from '@tiptap/react';

export function useEditorKeyboardFocus(editor: Editor | null) {
    useEffect(() => {
        if (!editor) {
            return;
        }

        // The Tab event that enters this editor originates outside it. Native
        // capture also sees pointer input from TipTap's React portals.
        const element = editor.view.dom;
        const owner = element.ownerDocument;
        function trackInputMethod(event: Event) {
            if (
                event instanceof KeyboardEvent &&
                !['Tab', 'Home', 'End'].includes(event.key) &&
                !event.key.startsWith('Arrow')
            ) {
                return;
            }

            element.dataset.keyboardSelection = String(
                event.type === 'keydown',
            );
        }

        owner.addEventListener('keydown', trackInputMethod, true);
        owner.addEventListener('pointerdown', trackInputMethod, true);

        return () => {
            owner.removeEventListener('keydown', trackInputMethod, true);
            owner.removeEventListener('pointerdown', trackInputMethod, true);
        };
    }, [editor]);
}
