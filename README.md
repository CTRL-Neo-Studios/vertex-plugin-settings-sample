# Writing goal

A [Vertex](https://github.com/CTRL-Neo-Studios/vertex) plugin: a goal for the note you're writing, in its status bar
(`Goal: 312 / 500 words`), coloured once you reach it, with milestones on the way (`· Halfway`). It's also a sample of
every kind of setting a plugin can have, built with
[`@type32/vertex-plugin`](https://www.npmjs.com/package/@type32/vertex-plugin).

- **The goal** counts words (or characters without spaces) in the open note, frontmatter left out.
- **Settings → Writing goal**: the goal, words or characters, the label, the colour when reached, a folder whose notes
  count (empty: every note) and tags that don't. A workspace can set its own goal; only a trusted one can set its own
  folder.
- **Milestones**, on the same page: points on the way, each with what the status bar says once you pass it. Search
  them, filter them by where they sit against the goal, remove several at once. Edits use the latest device-local
  list so changes in another window aren't lost. An unreadable list shows an error instead of saving over it.
- **A token**, kept in your system's keychain: a sample of a secret, which this plugin only stores. It asks for the
  `secrets` permission for that, and nothing else.

## Install

Settings → Plugins → Install…, and paste `https://github.com/CTRL-Neo-Studios/vertex-plugin-settings-sample`.

## What it shows of the plugin API

| | Where | Docs |
| --- | --- | --- |
| Settings drawn from the manifest: every field type, with descriptions and info | `plugin.json` | [The schema](https://github.com/CTRL-Neo-Studios/vertex/blob/dev/packages/vertex-plugin/docs/config.md#the-schema) |
| A key a workspace may override, one only a trusted workspace may | `plugin.json` | [Workspace overrides](https://github.com/CTRL-Neo-Studios/vertex/blob/dev/packages/vertex-plugin/docs/config.md#workspace-overrides) |
| A settings page below those fields, with a button in the page's header | `src/SettingsPage.vue` | [`ctx.settings.page`](https://github.com/CTRL-Neo-Studios/vertex/blob/dev/packages/vertex-plugin/docs/context.md#ctxsettingspage) |
| A widget in a stacked row; a list with search, a filter and an action on a selection | `src/SettingsPage.vue` | [Vertex's components](https://github.com/CTRL-Neo-Studios/vertex/blob/dev/packages/vertex-plugin/docs/ui.md#vertexs-components) |
| The config in the scope Settings edits, and Reset all | `src/SettingsPage.vue` | [`ScopedConfig`](https://github.com/CTRL-Neo-Studios/vertex/blob/dev/packages/vertex-plugin/docs/config.md#workspace-overrides) |
| A document of the plugin's own, followed in every window | `src/milestones.ts` | [`ctx.data`](https://github.com/CTRL-Neo-Studios/vertex/blob/dev/packages/vertex-plugin/docs/config.md#ctxdataglobal-ctxdataworkspace) |
| A secret in the keychain, and the permission it needs | `src/SettingsPage.vue`, `plugin.json` | [`ctx.secrets`](https://github.com/CTRL-Neo-Studios/vertex/blob/dev/packages/vertex-plugin/docs/config.md#ctxsecretsget-ctxsecretsset-ctxsecretsdelete) |
| A status bar item reading the config and the note's properties | `src/GoalStatus.vue` | [`ctx.views.statusItem`](https://github.com/CTRL-Neo-Studios/vertex/blob/dev/packages/vertex-plugin/docs/context.md#ctxviewsstatusitem) |
| Strings in two languages | `locales/` | [Strings](https://github.com/CTRL-Neo-Studios/vertex/blob/dev/packages/vertex-plugin/docs/package.md#strings) |

## Develop

The shared update API is unreleased. Check out Vertex alongside this project as `../vertex` and build its SDK first:

```sh
(cd ../vertex && bun install --frozen-lockfile && cd packages/vertex-plugin && bun run build)
```

```sh
bun install
bun test            # counting, which notes count, milestones
bun run typecheck
bun run build       # dist/ (with this README) and plugin.zip
```

Install `dist/` in Vertex (Settings → Plugins → Install… ▾ → From a folder) and run `bunx vite build --watch`.
This checkout requires Vertex `1.0.0-beta.2` or later. Before releasing, pin `VERTEX_SDK_REVISION` to the reviewed
commit SHA and provide `VERTEX_DEPENDENCIES_TOKEN` for a private checkout. Tag the plugin version.
