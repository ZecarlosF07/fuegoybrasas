import type { z } from "zod";

import type { configSchema, openingPeriodSchema } from "../validation/schemas";

export type BusinessConfig = z.infer<typeof configSchema>;
export type OpeningPeriod = z.infer<typeof openingPeriodSchema>;
export type ConfigFormProps = { start?: string; program?: import("@/features/loyalty/types/loyalty").ProgramPanelProps; initial: BusinessConfig; actorUserId: string };
export type ShiftEditorProps = ScheduleEditorProps & { index:number; day:number; close:()=>void };
export type WeekRowProps = { periods:OpeningPeriod[]; day:number; edit:(day:number,index:number)=>void };
export type ScheduleEditorProps = { periods: OpeningPeriod[]; disabled: boolean; onChange: (value: OpeningPeriod[]) => void };
export type ConfigFieldsProps = { section: string; config: BusinessConfig; disabled: boolean; errors?: Record<string, string[]> };
