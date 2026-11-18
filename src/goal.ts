/** The plugin's config, as its manifest's schema defines it (`plugin.json`). */
export interface GoalConfig {
    goal: number
    units: 'words' | 'characters'
    showInStatusBar: boolean
    label: string
    doneColor: string
    /** A workspace-relative folder: only the notes in it count. Empty: every note. */
    folder: string
    ignoredTags: string[]
}

/** A point on the way to the goal, with what to say there ("Halfway"). Kept in the plugin's data, not its config. */
export interface Milestone {
    id: string
    at: number
    note: string
}

const FRONTMATTER = /^---\r?\n[\s\S]*?\r?\n---[ \t]*(?:\r?\n|$)/
const words = new Intl.Segmenter(undefined, {granularity: 'word'})

/** The note's words (as the language's word breaks have them: each Han character is one) or its non-space characters, frontmatter left out. */
export function countOf(text: string, units: GoalConfig['units']): number {
    const body = text.replace(FRONTMATTER, '')
    if (units === 'characters') return [...body].filter(c => !/\s/.test(c)).length
    let count = 0
    for (const segment of words.segment(body)) if (segment.isWordLike) count++
    return count
}

/** Whether a note counts: inside the folder (when there's one) and without an ignored tag. */
export function counts(path: string, tags: readonly string[], config: Pick<GoalConfig, 'folder' | 'ignoredTags'>): boolean {
    const folder = config.folder.replace(/^\/+|\/+$/g, '')
    if (folder && !path.startsWith(`${folder}/`)) return false
    const ignored = new Set(config.ignoredTags.map(tag => tag.replace(/^#/, '').toLowerCase()))
    return !tags.some(tag => ignored.has(tag.toLowerCase()) || [...ignored].some(i => tag.toLowerCase().startsWith(`${i}/`)))
}

/** The last milestone the count has passed (or reached), if any. */
export function passed(count: number, milestones: readonly Milestone[]): Milestone | undefined {
    return [...milestones].filter(m => m.at <= count).sort((a, b) => b.at - a.at)[0]
}
