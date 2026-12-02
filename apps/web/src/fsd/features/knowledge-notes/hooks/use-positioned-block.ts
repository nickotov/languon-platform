import { useMemo } from 'react';
import { useEditorState, type NodeViewProps } from '@tiptap/react';
import { LearningBlockSchema } from '@languon/contracts';
import { blocksInDocument } from '../lib/positioned-learning-blocks';

export function usePositionedBlock(
    editor: NodeViewProps['editor'],
    node: NodeViewProps['node'],
) {
    // A moved atom may keep its node identity; refresh action availability from
    // the current document rather than retaining its old neighbor positions.
    const document = useEditorState({
        editor,
        selector: ({ editor: current }) => current.state.doc,
    });

    const block = useMemo(
        () => LearningBlockSchema.parse(node.attrs.block),
        [node.attrs.block],
    );
    const items = useMemo(() => blocksInDocument(document), [document]);

    return { block, items };
}
