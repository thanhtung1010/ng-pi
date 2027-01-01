import { IPiTreeSelectNode } from './tree-select.types';

export function collectNodeMap(
    nodes: readonly IPiTreeSelectNode[],
    map = new Map<string, IPiTreeSelectNode>()
): Map<string, IPiTreeSelectNode> {
    for (const node of nodes) {
        map.set(node.key, node);
        if (node.children?.length) {
            collectNodeMap(node.children, map);
        }
    }
    return map;
}

export function collectExpandableKeys(
    nodes: readonly IPiTreeSelectNode[],
    keys: string[] = []
): string[] {
    for (const node of nodes) {
        if (node.children?.length) {
            keys.push(node.key);
            collectExpandableKeys(node.children, keys);
        }
    }
    return keys;
}

export function collectCheckableDescendantKeys(node: IPiTreeSelectNode): string[] {
    const keys: string[] = [];
    for (const child of node.children ?? []) {
        if (!child.disabled && !child.disableCheckbox) keys.push(child.key);
        keys.push(...collectCheckableDescendantKeys(child));
    }
    return keys;
}

export function filterTreeNodes(
    nodes: readonly IPiTreeSelectNode[],
    lowerQuery: string
): readonly IPiTreeSelectNode[] {
    if (!lowerQuery) return nodes;
    const matched: IPiTreeSelectNode[] = [];
    for (const node of nodes) {
        const filteredChildren = node.children ? filterTreeNodes(node.children, lowerQuery) : [];
        const selfMatches = node.title.toLowerCase().includes(lowerQuery);
        if (selfMatches || filteredChildren.length > 0) {
            matched.push({
                ...node,
                children: filteredChildren.length > 0 ? filteredChildren : node.children,
            });
        }
    }
    return matched;
}

export function reconcileAncestors(
    nodes: readonly IPiTreeSelectNode[],
    checkedSet: Set<string>
): void {
    for (const node of nodes) {
        if (!node.children?.length) continue;
        reconcileAncestors(node.children, checkedSet);
        if (node.disabled || node.disableCheckbox) continue;
        const descendants = collectCheckableDescendantKeys(node);
        if (descendants.length === 0) continue;
        if (descendants.every((k) => checkedSet.has(k))) {
            checkedSet.add(node.key);
        } else {
            checkedSet.delete(node.key);
        }
    }
}
