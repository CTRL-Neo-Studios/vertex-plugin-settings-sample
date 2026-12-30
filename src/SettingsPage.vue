<script setup lang="ts">
import type {PluginContext, SettingsListAction, SettingsListFilter, SettingsPageProps} from '@type32/vertex-plugin'
import {SettingsList, SettingsRow, SettingsScrollLayout, SettingsSection} from '@type32/vertex-plugin/ui'
import {computed, onMounted, ref} from 'vue'
import manifest from '../plugin.json'
import type {GoalConfig, Milestone} from './goal'
import type {Milestones} from './milestones'

/**
 * The plugin's own part of its settings page, below the fields Vertex draws from the manifest: a preview of the status
 * bar (a widget in a stacked row), the milestones (a `SettingsList`), and a token in the keychain (`ctx.secrets`).
 * Its `SettingsScrollLayout` draws inside Vertex's page: the title and Reset all go in that page's header.
 */
const props = defineProps<SettingsPageProps & { ctx: PluginContext<GoalConfig>, milestones: Milestones }>()
const {t} = props.ctx.i18n
const key = (path: string) => `plugins.settings-sample.${path}`

// Reset all puts every field back: to the defaults for User, to the global values in a workspace.
const DEFAULTS = Object.fromEntries(manifest.config.schema.map(field => [field.key, field.default]))
const KEYS = Object.keys(DEFAULTS)
/** The config in the scope being edited, as stored, over the defaults. */
const config = computed(() => ({...DEFAULTS, ...props.config.effective}) as unknown as GoalConfig)

// The preview: what the status bar says at a count the slider picks.
const sample = ref(0)
onMounted(() => (sample.value = Math.round(config.value.goal / 2)))
const reached = computed(() => sample.value >= config.value.goal)

// The milestones: searched by their note, filtered by where they sit against the goal, removed after a question.
const query = ref('')
const items = computed(() => [...props.milestones.list.value].sort((a, b) => a.at - b.at))
const filters = computed<SettingsListFilter<Milestone>[]>(() => [
    {id: 'all', label: t(key('milestones.all'))},
    {id: 'under', label: t(key('milestones.under')), test: m => m.at < config.value.goal},
    {id: 'over', label: t(key('milestones.over')), test: m => m.at >= config.value.goal},
])
const remove = (gone: Milestone[]) => props.milestones.change(current => current.filter(m => !gone.some(g => g.id === m.id)))
const actions = computed<SettingsListAction<Milestone>[]>(() => [{
    id: 'remove',
    label: count => t(key('milestones.remove'), {count}),
    icon: 'i-lucide-trash-2',
    color: 'error',
    confirm: count => t(key('milestones.removeConfirm'), {count}),
    run: remove,
}])
function add() {
    const milestone = {id: crypto.randomUUID(), at: Math.round(config.value.goal / 2), note: t(key('milestones.halfway'))}
    return props.milestones.change(current => [...current, milestone])
}
const update = (id: string, patch: Partial<Milestone>) => props.milestones.change(current => current.map(m => (m.id === id ? {...m, ...patch} : m)))

// The token: written to the keychain, shown only as saved, deleted. Each call needs the `secrets` permission.
const TOKEN = 'token'
const saved = ref(false)
const draft = ref('')
const tokenError = ref<string>()
async function attempt(run: () => Promise<unknown>) {
    tokenError.value = undefined
    try {
        await run()
    } catch (error) {
        tokenError.value = t(key('token.failed'), {error: error instanceof Error ? error.message : String(error)})
    }
}
onMounted(() => attempt(async () => (saved.value = (await props.ctx.secrets.get(TOKEN)) !== undefined)))
const save = () => attempt(async () => {
    await props.ctx.secrets.set(TOKEN, draft.value)
    draft.value = ''
    saved.value = true
})
const forget = () => attempt(async () => {
    await props.ctx.secrets.delete(TOKEN)
    saved.value = false
})
</script>

<template>
    <SettingsScrollLayout :title="t(key('page.title'))">
        <template #header-trailing>
            <UButton
                size="sm"
                color="neutral"
                variant="ghost"
                icon="i-lucide-rotate-ccw"
                :label="t(key('page.resetAll'))"
                :disabled="!props.config.isDirty(KEYS, DEFAULTS)"
                data-sample-reset-all
                @click="props.config.reset(KEYS, DEFAULTS)"
            />
        </template>
        <div class="tw:space-y-4">
            <SettingsSection :title="t(key('preview.title'))" :description="t(key('preview.description'))">
                <SettingsRow stacked :label="t(key('preview.count'))" :description="t(key('preview.countHelp'))" data-sample-preview>
                    <div class="tw:space-y-2">
                        <USlider v-model="sample" :min="0" :max="Math.round(config.goal * 1.5)" :step="10" size="sm"/>
                        <div class="tw:h-2 tw:rounded-full tw:bg-elevated tw:overflow-hidden">
                            <div
                                class="tw:h-full tw:rounded-full tw:bg-primary tw:transition-all"
                                :style="{width: `${Math.min(100, (sample / config.goal) * 100)}%`, ...(reached && {background: config.doneColor})}"
                            />
                        </div>
                        <p class="tw:text-xs tw:font-mono" :style="reached ? {color: config.doneColor} : undefined">
                            {{ t(key(`status.${config.units}`), {label: config.label, count: sample, goal: config.goal}) }}
                        </p>
                    </div>
                </SettingsRow>
            </SettingsSection>

            <SettingsSection :title="t(key('milestones.title'))" :description="t(key('milestones.description'))" :info="t(key('milestones.info'))">
                <template #actions>
                    <UButton size="xs" color="neutral" variant="ghost" icon="i-lucide-plus" :label="t(key('milestones.add'))" data-sample-add @click="add"/>
                </template>
                <UAlert v-if="milestones.error.value" color="error" :title="milestones.error.value"/>
                <SettingsList
                    v-model:query="query"
                    :items
                    :text="m => m.note"
                    :filters
                    :actions
                    :placeholder="t(key('milestones.search'))"
                    :empty="t(key('milestones.empty'))"
                >
                    <template #row="{item}">
                        <div class="tw:flex tw:items-center tw:gap-2">
                            <UInputNumber
                                class="tw:w-28"
                                size="sm"
                                :model-value="item.at"
                                :min="1"
                                :step="50"
                                :aria-label="t(key('milestones.at'))"
                                @update:model-value="(at: number | null) => at && update(item.id, {at})"
                            />
                            <UInput
                                class="tw:flex-1 tw:min-w-0"
                                size="sm"
                                :model-value="item.note"
                                :aria-label="t(key('milestones.note'))"
                                @change="(e: Event) => update(item.id, {note: (e.target as HTMLInputElement).value})"
                            />
                        </div>
                    </template>
                    <template #actions="{item}">
                        <UButton size="xs" color="neutral" variant="ghost" icon="i-lucide-trash-2" :aria-label="t(key('milestones.removeOne'))" @click="remove([item])"/>
                    </template>
                </SettingsList>
            </SettingsSection>

            <SettingsSection :title="t(key('token.title'))" :description="t(key('token.description'))" :info="t(key('token.info'))">
                <SettingsRow :label="t(key('token.label'))" :error="tokenError" data-sample-token>
                    <UBadge v-if="saved" size="sm" color="success" variant="subtle" icon="i-lucide-key-round" :label="t(key('token.saved'))" data-sample-token-saved/>
                    <UInput v-model="draft" class="tw:w-44" size="sm" type="password" :placeholder="t(key('token.placeholder'))" @keydown.enter="draft && save()"/>
                    <UButton size="sm" color="neutral" variant="outline" :label="t(key('token.save'))" :disabled="!draft" data-sample-token-save @click="save"/>
                    <UButton v-if="saved" size="sm" color="error" variant="ghost" icon="i-lucide-trash-2" :aria-label="t(key('token.delete'))" data-sample-token-delete @click="forget"/>
                </SettingsRow>
            </SettingsSection>
        </div>
    </SettingsScrollLayout>
</template>
