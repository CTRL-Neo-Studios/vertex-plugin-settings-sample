import {describe, expect, it} from 'bun:test'
import {countOf, counts, passed} from './goal'

describe('countOf', () => {
    it('counts words (a hyphen splits one, as the language’s word breaks do), frontmatter left out', () => {
        expect(countOf('---\ntitle: A long title here\n---\nOne two, three-four.\n\n- five', 'words')).toBe(5)
        expect(countOf('Hello 世界', 'words')).toBeGreaterThanOrEqual(2)
    })

    it('counts characters without spaces', () => {
        expect(countOf('---\na: b\n---\nab c\n d', 'characters')).toBe(4)
    })
})

describe('counts', () => {
    const config = {folder: 'Drafts/', ignoredTags: ['#Archive']}
    it('takes notes in the folder, without an ignored tag (or one under it)', () => {
        expect(counts('Drafts/Chapter.md', ['idea'], config)).toBe(true)
        expect(counts('Notes/Chapter.md', [], config)).toBe(false)
        expect(counts('Drafts/Old.md', ['archive/2024'], config)).toBe(false)
        expect(counts('Anywhere.md', [], {folder: '', ignoredTags: []})).toBe(true)
    })
})

describe('passed', () => {
    it('is the furthest milestone reached', () => {
        const milestones = [{id: 'a', at: 250, note: 'Halfway'}, {id: 'b', at: 100, note: 'Started'}]
        expect(passed(260, milestones)?.note).toBe('Halfway')
        expect(passed(100, milestones)?.note).toBe('Started')
        expect(passed(50, milestones)).toBeUndefined()
    })
})
