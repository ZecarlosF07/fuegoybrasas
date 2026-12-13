import { expect, it } from "vitest";

import { changeCount, parsePart } from "./composition";

it("conserva textos anteriores, incrementa y quita la línea elegida",()=>{
  expect(parsePart("¼ de pollo")).toEqual({count:1,label:"¼ de pollo"});
  expect(changeCount(["Papas","Papas"],"Papas",1,1)).toEqual(["Papas","2 × Papas"]);
  expect(changeCount(["1 × Papas"],"Papas",-1)).toEqual([]);
  expect(changeCount(["99 × Papas"],"Papas",1)).toEqual(["99 × Papas"]);
});
