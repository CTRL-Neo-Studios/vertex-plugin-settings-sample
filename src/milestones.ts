import type {PluginContext} from '@type32/vertex-plugin'
import {shallowRef, type ShallowRef} from 'vue'
import type {GoalConfig, Milestone} from './goal'

/** The plugin's document in Vertex's data folder (`ctx.data.global`): its milestones, for every workspace. */
interface Data {
    milestones?: Milestone[]
}

export interface Milestones {
    list: ShallowRef<Milestone[]>
    save(milestones: Milestone[]): Promise<void>
}

/** The milestones, followed in every window (a change in Settings shows in the status bar at once). */
export function useMilestones(ctx: PluginContext<GoalConfig>): Milestones {
    const list = shallowRef<Milestone[]>([])
    const store = ctx.data.global
    const take = (data: unknown) => (list.value = (data as Data | undefined)?.milestones ?? [])
    void store.get().then(take)
    store.onChange(take)
    return {list, save: milestones => store.set({milestones} satisfies Data)}
}
