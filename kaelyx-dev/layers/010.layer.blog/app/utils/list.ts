/**
 * True when both lists hold the same items in the same order. Compares by reference, not by value.
 * Used to skip writing a model when a new array has the same contents as the old one.
 */
export function sameItems<T>(a: readonly T[], b: readonly T[]): boolean {
    return a.length === b.length && a.every((item, i) => item === b[i])
}
