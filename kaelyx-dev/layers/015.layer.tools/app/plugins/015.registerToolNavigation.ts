/**
 * Puts defineTool() tools that set `meta.navigation` into the site navigation.
 *
 * Tools made with defineToolMeta() need nothing here: their meta is read when building, so the tools
 * module puts their navigation on the route. The meta of a defineTool() tool is only known when the app
 * runs, so this plugin copies it onto the tool's route record when the app starts. useNavigation reads
 * NavigationMeta from the route records, so the tool then shows under its parent with no other changes.
 */
export default defineNuxtPlugin({
    name: 'tools:navigation',
    setup() {
        const records = useRouter().getRoutes()
        for (const tool of useTools().list()) {
            if (!tool.navigation) continue
            const record = records.find(route => route.name === tool.routeName)
            if (!record) {
                if (import.meta.dev) console.warn(`[tools] No route named "${tool.routeName}" for tool "${tool.slug}"`)
                continue
            }
            // Set when building, for defineToolMeta() tools
            if (record.meta.NavigationMeta) continue
            record.meta.NavigationMeta = tool.navigation
        }
    },
})
