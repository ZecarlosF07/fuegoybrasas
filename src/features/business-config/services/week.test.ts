import { describe, expect, it } from "vitest";

import { daySegments, planShifts, suggestShift } from "./week";

const morning={day:1,opensAt:"08:00",closesAt:"12:00",closesNextDay:false};
const night={day:7,opensAt:"23:00",closesAt:"09:00",closesNextDay:true};

describe("Edición gráfica de horarios",()=>{
  it("sugiere un horario libre incluso después de un cierre nocturno",()=>{
    const shift=suggestShift([night],1);
    expect(shift.opensAt).toBe("09:00");
    expect(planShifts([night],-1,[1],shift)).toHaveLength(2);
  });
  it("detecta domingo a lunes y representa la continuación del domingo",()=>{
    expect(planShifts([night],-1,[1],morning)).toContain("domingo");
    expect(daySegments([night],1)[0]).toMatchObject({index:0,start:0,end:540});
    expect(daySegments([night],7)[0]).toMatchObject({index:0,start:1380,end:1440});
  });
  it("acepta turnos contiguos y reemplaza sin comparar contra el original",()=>{
    const next={...morning,opensAt:"12:00",closesAt:"18:00"};
    expect(planShifts([morning],-1,[1],next)).toEqual([morning,next]);
    expect(planShifts([morning],0,[2,1],morning)).toEqual([morning,{...morning,day:2}]);
  });
  it("rechaza el bloque completo si hay un cruce o se supera el límite",()=>{
    expect(planShifts([morning],-1,[2,1],morning)).toContain("Lunes");
    expect(planShifts(Array(28).fill(morning),-1,[2],morning)).toContain("28");
    expect(planShifts([],-1,[],night)).toContain("día");
  });
});
