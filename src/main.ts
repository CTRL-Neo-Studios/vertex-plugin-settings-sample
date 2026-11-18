import {definePlugin, type SettingsPageProps, type StatusItemProps} from '@type32/vertex-plugin'
import {h} from 'vue'
import type {GoalConfig} from './goal'
import GoalStatus from './GoalStatus.vue'
import {useMilestones} from './milestones'
import SettingsPage from './SettingsPage.vue'
import './style.css'

export default definePlugin<GoalConfig>({
    setup(ctx) {
        const milestones = useMilestones(ctx)
        // In the note's status bar, after the word count; it reads the config and the milestones.
        ctx.views.statusItem({
            id: 'goal',
            viewers: ['markdown'],
            component: async () => (props: StatusItemProps) => h(GoalStatus, {...props, ctx, milestones}),
        })
        // Below the fields Vertex draws from `plugin.json`, on the plugin's one settings page.
        ctx.settings.page({
            id: 'settings-sample',
            label: 'plugins.settings-sample.page.nav',
            component: async () => (props: SettingsPageProps) => h(SettingsPage, {...props, ctx, milestones}),
        })
    },
})
