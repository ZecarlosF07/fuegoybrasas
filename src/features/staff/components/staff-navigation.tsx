"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { useRef, useState } from "react";

import type { StaffNavigationProps } from "../types/presentation";
import { Button } from "@/components/ui/button";
import { sections } from "@/features/catalog-admin/services/workspace";

const STAFF_LINKS = [{ href: "/personal", label: "Inicio del personal" }];
const MANAGER_LINKS = [
  { href: "/administracion", label: "Panel del local" },
  ...sections.map(([key,label]) => ({ href: "/administracion/carta?ver=" + key, label })),
  { href: "/administracion#fidelizacion", label: "Resumen de fidelización" },
  { href: "/administracion/incidencias", label: "Incidencias" },
  { href: "/administracion/personal", label: "Administrar personal" },
  { href: "/administracion/configuracion", label: "Configuración" },
];

export function StaffNavigation({ manager }: StaffNavigationProps) {
  const pathname = usePathname();
  const section = useSearchParams().get("ver");
  const [expanded, setExpanded] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);
  const links = manager ? [...STAFF_LINKS, ...MANAGER_LINKS] : STAFF_LINKS;
  return <div className="space-y-3">
    <div className="flex items-center gap-1 rounded-card bg-brand-subtle p-1 lg:hidden">
      {(manager ? [["/administracion","Panel"],["/personal","Atender"],["/administracion/carta","Carta"]] : [["/personal","Atender"]]).map(([href,label])=>
        <Link key={href} href={href} onClick={()=>setExpanded(false)} aria-current={pathname===href?"page":undefined}
          className="grid min-h-12 grow place-items-center rounded-button px-1 text-sm font-bold aria-[current=page]:bg-brand-action aria-[current=page]:text-brand-surface">{label}</Link>)}
    <Button ref={toggle} variant="secondary" aria-label={expanded?"Cerrar menú del panel":"Abrir menú del panel"} className="px-2 text-sm" aria-expanded={expanded} aria-controls="staff-navigation" onClick={() => setExpanded(!expanded)}>{expanded?"Cerrar":"Menú"}<span aria-hidden="true">{expanded ? "−" : "+"}</span></Button>
    </div>
    <nav id="staff-navigation" aria-label="Navegación del personal" onKeyDown={(event) => { if (event.key === "Escape") { setExpanded(false); toggle.current?.focus(); } }} className={(expanded ? "flex " : "hidden ") + "flex-col gap-1 rounded-card border border-brand-border bg-brand-subtle p-2 lg:flex"}>
    {links.map((link) => {
      const part = sections.some(([key]) => key === section) ? section : "productos";
      const current = (pathname === "/administracion/carta" && link.href.endsWith("?ver=" + part)) || pathname === link.href || (link.href === "/personal" && pathname.startsWith("/personal/clientes/")) || (link.href === "/administracion" && pathname.startsWith("/administracion/clientes/"));
      return <Link key={link.href} href={link.href} onClick={() => setExpanded(false)} aria-current={current ? "page" : undefined} className={"inline-flex min-h-12 items-center rounded-field px-3 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-action " + (current ? "bg-brand-action text-brand-surface underline underline-offset-4" : "text-brand-ink hover:bg-brand-surface")}>{link.label}</Link>;
    })}
    </nav>
  </div>;
}
