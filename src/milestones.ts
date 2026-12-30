import type {PluginContext} from '@type32/vertex-plugin'
import {shallowRef, type ShallowRef} from 'vue'
import type {GoalConfig, Milestone} from './goal'

/** The plugin's document in Vertex's data folder (`ctx.data.global`): its milestones, for every workspace. */
interface Data {
    milestones?: Milestone[]
}

export interface Milestones {
    list: ShallowRef<Milestone[]>
    error: ShallowRef<string | undefined>
    change(edit: (current: Milestone[]) => Milestone[]): Promise<void>
}

/** The milestones, followed in every window (a change in Settings shows in the status bar at once). */
export function useMilestones(ctx: PluginContext<GoalConfig>): Milestones {
    const list = shallowRef<Milestone[]>([])
    const store = ctx.data.global
    const error = shallowRef<string>()
    const failed = (cause: unknown) => { error.value = String(cause) }
    const take = (data: unknown) => {
        list.value = (data as Data | undefined)?.milestones ?? []
        error.value = undefined
    }
    let refreshed = false
    store.onChange(data => {
        refreshed = true
        take(data)
    })
    void store.get().then(data => { if (!refreshed) take(data) }, cause => { if (!refreshed) failed(cause) })
    async function change(edit: (current: Milestone[]) => Milestone[]) {
        try {
            await store.update(current => {
                const data = (current ?? {}) as Data
                return {...data, milestones: edit(data.milestones ?? [])}
            }, {signal: ctx.lifetime.signal})
        } catch (cause) {
            if (!ctx.lifetime.signal.aborted) failed(cause)
        }
    }
    return {list, error, change}
}
