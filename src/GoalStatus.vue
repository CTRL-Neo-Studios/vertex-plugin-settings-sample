<script setup lang="ts">
import type {PluginContext, StatusItemProps} from '@type32/vertex-plugin'
import {tagsOf} from '@type32/vertex-plugin/vault'
import {computed} from 'vue'
import {countOf, counts, passed, type GoalConfig} from './goal'
import type {Milestones} from './milestones'

/**
 * In the note's status bar: its count against the goal, the last milestone it passed, the goal's colour once reached.
 * `ms-3`: the bar sets its items side by side, and the word counter before this one has no margin of its own.
 */
const props = defineProps<StatusItemProps & { ctx: PluginContext<GoalConfig>, milestones: Milestones }>()
const {t} = props.ctx.i18n
const config = computed(() => props.ctx.config.value)

const entry = computed(() => props.session.index.byUuid(props.fileId))
const shown = computed(() => config.value.showInStatusBar && counts(entry.value?.relativePath ?? props.filePath, tagsOf(entry.value?.properties ?? {}), config.value))
const count = computed(() => countOf(props.text, config.value.units))
const reached = computed(() => count.value >= config.value.goal)
const milestone = computed(() => passed(count.value, props.milestones.list.value))
</script>

<template>
    <div v-if="shown" class="tw:ms-3 tw:flex tw:items-center tw:gap-1.5 tw:text-xs tw:select-none" :style="reached ? {color: config.doneColor} : undefined" data-goal-status>
        <span class="tw:font-mono">{{ t(`plugins.settings-sample.status.${config.units}`, {label: config.label, count, goal: config.goal}) }}</span>
        <span v-if="milestone" class="tw:text-muted">· {{ milestone.note }}</span>
    </div>
</template>
