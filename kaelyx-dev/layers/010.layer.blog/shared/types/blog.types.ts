export type BlogPost = {
    title: string,
    slug: string,
    description: string,
    date: Date,
    category: string,
    tags: string[]
}

export type NativeShareObject = {
    title: string,
    text: string,
    url: string
}