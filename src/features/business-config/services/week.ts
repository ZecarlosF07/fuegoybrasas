import { clockMinutes, hasScheduleOverlap } from "./schedule";
import type { OpeningPeriod } from "../types/config";
import { openingPeriodSchema } from "../validation/schemas";

export const DAYS = ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado", "Domingo"];
export function timeRange(p:OpeningPeriod) {
  return p.opensAt + "–" + p.closesAt + (p.closesNextDay ? " (+1)" : "");
}
export function daySegments(periods:OpeningPeriod[], day:number) {
  return periods.flatMap((p,index)=>{
    const own=p.day===day;
    if (!own && !(p.closesNextDay && p.day%7+1===day && p.closesAt!=="00:00")) return [];
    const start=own ? clockMinutes(p.opensAt) : 0;
    const end=own && p.closesNextDay ? 1440 : clockMinutes(p.closesAt);
    return [{index,start,end,label:own?timeRange(p):"Hasta "+p.closesAt+" del turno anterior"}];
  }).sort((a,b)=>a.start-b.start);
}

export function suggestShift(periods:OpeningPeriod[],day:number) {
  const slots=daySegments(periods,day);
  const format=(n:number)=>String(Math.floor(n/60)%24).padStart(2,"0")+":"+String(n%60).padStart(2,"0");
  if (!slots.length) return {day,opensAt:"12:00",closesAt:"22:00",closesNextDay:false};
  function gap(preferred:number) {
    let start=preferred;
    for (const slot of [...slots,{start:1440,end:1440}]) {
      const end=Math.min(slot.start,start+240);
      if (end-start>=(preferred===0?1:60)) return {day,opensAt:format(start),closesAt:format(end),closesNextDay:end===1440};
      start=Math.max(start,slot.end);
    }
  }
  return gap(480) ?? gap(0) ?? {day,opensAt:"",closesAt:"",closesNextDay:false};
}

export function planShifts(periods:OpeningPeriod[], index:number, days:number[], shift:OpeningPeriod) {
  const next=periods.filter((_,i)=>i!==index);
  if (!days.length) return "Selecciona al menos un día.";
  if (next.length+days.length>28) return "El máximo es de 28 turnos semanales.";
  if (!openingPeriodSchema.safeParse(shift).success) return "Revisa las horas. Si cierras después de medianoche, marca el día siguiente.";
  if (shift.closesNextDay && shift.closesAt>shift.opensAt) return "Un turno no puede superar 24 horas.";
  for (const day of days) {
    const candidate={...shift,day};
    const other=next.find(p=>hasScheduleOverlap([p,candidate]));
    if (other) return DAYS[day-1]+": se cruza con "+DAYS[other.day-1].toLowerCase()+" "+timeRange(other)+".";
    next.push(candidate);
  }
  return next.sort((a,b)=>a.day-b.day || a.opensAt.localeCompare(b.opensAt));
}
