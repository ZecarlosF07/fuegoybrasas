"use client";

import { useEffect, useRef, useState } from "react";

import { DAYS, daySegments, planShifts, suggestShift, timeRange } from "../services/week";
import type { ScheduleEditorProps, ShiftEditorProps, WeekRowProps } from "../types/config";
import { Button } from "@/components/ui/button";
import { CheckboxField } from "@/components/ui/checkbox-field";
import { TextField } from "@/components/ui/text-field";

function WeekRow({periods,day,edit}:WeekRowProps) {
  const slots=daySegments(periods,day);
  const label=DAYS[day-1];
  return <div className="grid grid-cols-[3rem_1fr] items-center gap-2 border-t border-brand-border">
    <button type="button" onClick={()=>edit(day,-1)} aria-label={"Agregar turno el "+label} className="min-h-12 rounded-field font-bold text-brand-action hover:bg-brand-subtle">{label.slice(0,3)}</button>
    <div className="relative min-w-0">
      <svg aria-hidden="true" viewBox="0 0 1440 12" preserveAspectRatio="none" className="absolute top-0 h-2 w-full overflow-hidden rounded-full bg-brand-border">
        {slots.map(slot=><rect key={slot.index} x={slot.start} y="0" width={slot.end-slot.start} height="12" className="fill-brand-action"/>)}
        {[360,720,1080].map(x=><rect key={"tick"+x} x={x} width="5" height="12" className="fill-brand-surface"/>)}
      </svg>
      <div className="flex flex-wrap items-center gap-x-2 pt-1">
        {slots.map(slot=><button key={slot.index} type="button" className="min-h-11 text-sm font-semibold tabular-nums underline decoration-brand-border underline-offset-4"
          aria-label={"Editar "+label+" "+slot.label} onClick={()=>edit(periods[slot.index].day,slot.index)}>{slot.label}</button>)}
        {!slots.length && <button type="button" className="min-h-11 text-sm text-brand-muted" onClick={()=>edit(day,-1)}>Sin turno · Agregar</button>}
      </div>
    </div>
  </div>;
}

function ShiftEditor({index,day,periods,onChange,close}:ShiftEditorProps) {
  const dialog=useRef<HTMLDialogElement>(null);
  const [shift,setShift]=useState(()=>periods[index] ?? suggestShift(periods,day));
  const [days,setDays]=useState([day]);
  const plan=planShifts(periods,index,days,shift);
  useEffect(()=>{
    const node=dialog.current;
    node?.showModal();
    return ()=>node?.close();
  },[]);
  function remove() {
    if (!window.confirm("¿Quitar el turno del "+DAYS[day-1]+" "+timeRange(periods[index])+"?")) return;
    onChange(periods.filter((_,i)=>i!==index)); close();
  }
  return <dialog ref={dialog} aria-labelledby="turno" onCancel={close} onKeyDown={e=>{if(e.key==="Enter" && e.target instanceof HTMLInputElement) e.preventDefault();}}
    className="fixed inset-0 m-auto max-h-[92dvh] w-[min(30rem,94vw)] max-w-none space-y-4 overflow-y-auto rounded-card bg-brand-surface p-4 text-brand-ink backdrop:bg-brand-ink/60">
    <h3 id="turno" className="font-brand text-2xl text-brand-action">{index<0?"Nuevo turno":"Editar turno del "+DAYS[day-1]}</h3>
    <div className="grid grid-cols-2 gap-2">
      <TextField id="abre" type="time" label="Apertura" value={shift.opensAt} onChange={e=>setShift({...shift,opensAt:e.target.value})}/>
      <TextField id="cierra" type="time" label="Cierre" value={shift.closesAt} onChange={e=>setShift({...shift,closesAt:e.target.value})}/>
    </div>
    <CheckboxField id="overnight" label="Cierra al día siguiente" checked={shift.closesNextDay} onChange={e=>setShift({...shift,closesNextDay:e.target.checked})}/>
    <p className="text-sm">{index<0?"Aplicar a estos días":"Elige los días que reemplazarán este turno. Los demás turnos se conservan."}</p>
    <div className="grid grid-cols-4 gap-2">
      {DAYS.map((name,i)=><button type="button" key={name} aria-label={name} aria-pressed={days.includes(i+1)}
        className="min-h-12 rounded-field border border-brand-control-border text-sm font-bold aria-pressed:bg-brand-action aria-pressed:text-brand-surface"
        onClick={()=>setDays(days.includes(i+1)?days.filter(d=>d!==i+1):[...days,i+1])}>{name.slice(0,3)}</button>)}
      <button type="button" className="min-h-12 text-sm font-bold text-brand-action underline" onClick={()=>setDays([1,2,3,4,5,6,7])}>Todos</button>
    </div>
    {typeof plan==="string" ? <p role="alert" className="font-semibold text-brand-danger">{plan}</p>:<p className="text-sm text-brand-success">Sin cruces · {days.length} {days.length===1?"día":"días"}</p>}
    <div className="flex flex-wrap gap-2">
      <Button disabled={typeof plan==="string"} onClick={()=>{if (typeof plan!=="string") {onChange(plan);close();}}}>Aplicar turno</Button>
      <Button variant="secondary" onClick={close}>Cancelar</Button>
      {index>=0 && <button type="button" className="min-h-12 text-brand-danger underline" onClick={remove}>Quitar turno</button>}
    </div>
  </dialog>;
}

export function ScheduleEditor(props:ScheduleEditorProps) {
  const [selected,setSelected]=useState<number|null>(null);
  const [day,setDay]=useState(1);
  function edit(d:number,i:number) {setDay(d);setSelected(i);}
  return <fieldset disabled={props.disabled} className="min-w-0 space-y-2">
    <legend className="font-brand text-2xl">Horario semanal</legend>
    <div className="flex flex-wrap items-center justify-between gap-2">
      <span className="text-sm text-brand-muted">Hora de Lima · {props.periods.length}/28 turnos</span>
      <Button disabled={props.periods.length>=28} onClick={()=>edit(1,-1)}>Agregar turno</Button>
    </div>
    <p className="text-sm text-brand-muted">Toca el día para añadir o la hora para editar.</p>
    {props.periods.some(p=>p.closesNextDay) && <p className="text-sm">+1 indica cierre al día siguiente.</p>}
    <div className="ml-14 flex justify-between text-xs tabular-nums text-brand-muted">{["00","06","12","18","24"].map(t=><span key={t}>{t}</span>)}</div>
    <div>{DAYS.map((label,i)=><WeekRow key={label} periods={props.periods} day={i+1} edit={edit}/>)}</div>
    {selected!==null && <ShiftEditor {...props} index={selected} day={day} close={()=>setSelected(null)}/>}
  </fieldset>;
}
