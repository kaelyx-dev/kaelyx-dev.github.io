import type { Tool } from '#layers/tools/shared/types/tool.types'

export interface ToolEntryProps extends Pick<Tool, 'name' | 'path'>, Partial<Pick<Tool, 'description'>> {}
