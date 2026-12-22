import { IPiCascaderOption, IPiCascaderSearchResult } from './cascader.types';

export function resolvePathOptions(
    options: readonly IPiCascaderOption[],
    values: readonly string[],
    lazyChildrenMap: ReadonlyMap<string, readonly IPiCascaderOption[]>
): readonly IPiCascaderOption[] {
    const result: IPiCascaderOption[] = [];
    const pathValues: string[] = [];
    let currentList = options;
    for (const val of values) {
        const found = currentList.find((o) => o.value === val);
        if (!found) break;
        result.push(found);
        pathValues.push(found.value);
        currentList = lazyChildrenMap.get(pathValues.join('\0')) ?? found.children ?? [];
    }
    return result;
}

export function flattenPaths(
    options: readonly IPiCascaderOption[],
    lazyChildrenMap: ReadonlyMap<string, readonly IPiCascaderOption[]>,
    separator: string,
    prefix: readonly IPiCascaderOption[] = []
): IPiCascaderSearchResult[] {
    const results: IPiCascaderSearchResult[] = [];
    for (const opt of options) {
        const nextPath = [...prefix, opt];
        const pathKey = nextPath.map((p) => p.value).join('\0');
        const children = lazyChildrenMap.get(pathKey) ?? opt.children;
        if (children && children.length > 0) {
            results.push(...flattenPaths(children, lazyChildrenMap, separator, nextPath));
        } else {
            results.push({
                path: nextPath,
                values: nextPath.map((p) => p.value),
                displayLabel: nextPath.map((p) => p.label).join(separator),
                disabled: nextPath.some((p) => Boolean(p.disabled)),
            });
        }
    }
    return results;
}
