import { IPiTreeNode, IPiTreeTitlePart } from './tree.types';

export function splitTitleParts(title: string, query: string): readonly IPiTreeTitlePart[] {
    if (!query) return [{ text: title, match: false }];
    const lowerTitle = title.toLowerCase();
    const lowerQuery = query.toLowerCase();
    const parts: IPiTreeTitlePart[] = [];
    let cursor = 0;

    while (cursor < title.length) {
        const matchIdx = lowerTitle.indexOf(lowerQuery, cursor);
        if (matchIdx === -1) {
            parts.push({ text: title.slice(cursor), match: false });
            break;
        }
        if (matchIdx > cursor) {
            parts.push({ text: title.slice(cursor, matchIdx), match: false });
        }
        parts.push({ text: title.slice(matchIdx, matchIdx + lowerQuery.length), match: true });
        cursor = matchIdx + lowerQuery.length;
    }

    return parts.length > 0 ? parts : [{ text: title, match: false }];
}

export function mergeLoadedChildren(
    nodes: readonly IPiTreeNode[],
    loadedMap: ReadonlyMap<string, readonly IPiTreeNode[]>
): readonly IPiTreeNode[] {
    if (loadedMap.size === 0) return nodes;
    return nodes.map((node) => {
        const loaded = loadedMap.get(node.key);
        const sourceChildren = loaded ?? node.children;
        if (!sourceChildren?.length) return node;
        return {
            ...node,
            children: mergeLoadedChildren(sourceChildren, loadedMap),
        };
    });
}

export function collectAllExpandableKeys(
    nodes: readonly IPiTreeNode[],
    hasLoadData: boolean,
    loadedMap: ReadonlyMap<string, readonly IPiTreeNode[]>
): string[] {
    const keys: string[] = [];
    for (const node of nodes) {
        const hasChildren = Boolean(node.children?.length);
        const isExpandable = hasChildren || (hasLoadData && !node.isLeaf && !loadedMap.has(node.key));
        if (isExpandable) {
            keys.push(node.key);
            if (node.children?.length) {
                keys.push(...collectAllExpandableKeys(node.children, hasLoadData, loadedMap));
            }
        }
    }
    return keys;
}

export function collectCheckableDescendantKeys(node: IPiTreeNode): string[] {
    const keys: string[] = [];
    for (const child of node.children ?? []) {
        if (!child.disabled && !child.disableCheckbox) {
            keys.push(child.key);
        }
        keys.push(...collectCheckableDescendantKeys(child));
    }
    return keys;
}

export function filterTreeByQuery(
    nodes: readonly IPiTreeNode[],
    lowerQuery: string
): readonly IPiTreeNode[] {
    if (!lowerQuery) return nodes;
    const matched: IPiTreeNode[] = [];
    for (const node of nodes) {
        const filteredChildren = node.children ? filterTreeByQuery(node.children, lowerQuery) : [];
        const matchesSelf = node.title.toLowerCase().includes(lowerQuery);
        if (matchesSelf || filteredChildren.length > 0) {
            matched.push({
                ...node,
                children: filteredChildren.length > 0 ? filteredChildren : node.children,
            });
        }
    }
    return matched;
}

export function computeAncestorKeys(
    nodes: readonly IPiTreeNode[],
    lowerQuery: string,
    target: Set<string> = new Set()
): Set<string> {
    if (!lowerQuery) return target;
    for (const node of nodes) {
        if (node.children?.length) {
            const before = target.size;
            const childMatches = hasQueryMatch(node.children, lowerQuery);
            if (childMatches) {
                target.add(node.key);
                computeAncestorKeys(node.children, lowerQuery, target);
            } else if (before !== target.size) {
                target.add(node.key);
            }
        }
    }
    return target;
}

export function hasQueryMatch(nodes: readonly IPiTreeNode[], lowerQuery: string): boolean {
    for (const node of nodes) {
        if (node.title.toLowerCase().includes(lowerQuery)) return true;
        if (node.children?.length && hasQueryMatch(node.children, lowerQuery)) return true;
    }
    return false;
}

export function computeNodeCheckState(
    node: IPiTreeNode,
    checkedSet: ReadonlySet<string>,
    checkStrictly: boolean
): { readonly checked: boolean; readonly indeterminate: boolean } {
    const hasChildren = Boolean(node.children?.length);
    if (checkStrictly || !hasChildren) {
        return { checked: checkedSet.has(node.key), indeterminate: false };
    }

    const descendants = collectCheckableDescendantKeys(node);
    if (descendants.length === 0) {
        return { checked: checkedSet.has(node.key), indeterminate: false };
    }

    let checkedCount = 0;
    for (const key of descendants) {
        if (checkedSet.has(key)) checkedCount++;
    }

    if (checkedCount === descendants.length) {
        return { checked: true, indeterminate: false };
    }
    if (checkedCount > 0) {
        return { checked: false, indeterminate: true };
    }
    return { checked: checkedSet.has(node.key), indeterminate: false };
}
