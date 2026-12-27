const PATH_PARTS = /^([^?#]*)(.*)$/s

const FILE_PATH = /\/[^/]+\.[a-z\d]+$/i

export const isFilePath = (path: string): boolean => FILE_PATH.test(PATH_PARTS.exec(path)![1]!)

export const toPagePath = (path: string): string => {
    const [, pathname, suffix] = PATH_PARTS.exec(path)!
    return isFilePath(path) || pathname!.endsWith('/') ? path : `${pathname}/${suffix}`
}
