"use client";

import { useState } from "react";
import type { FormEvent } from "react";

import { ManagementFeedback } from "./operation-feedback";
import { StaffEditor } from "./staff-editor";
import { useManagementOperation } from "../hooks/use-management-operation";
import { getManagedStaffAction } from "../server/staff-actions";
import { managementFormError } from "../services/forms";
import { managementBlocked } from "../services/journal";
import type { StaffPanelProps } from "../types/management";
import { invitationSchema } from "../validation/schemas";
import { Button } from "@/components/ui/button";
import { SelectField } from "@/components/ui/select-field";
import { SubmitButton } from "@/components/ui/submit-button";
import { TextField } from "@/components/ui/text-field";

export function StaffPanel({ initial, actorUserId }: StaffPanelProps) {
  const [inviting,setInviting]=useState(false);
  const [staff, setStaff] = useState(initial.staff);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  async function reload() {
    const result = await getManagedStaffAction();
    if (!result.ok) throw new Error("No pudimos consultar el personal actual.");
    setStaff(result.data.staff); setInviting(false);
  }
  const operation = useManagementOperation(actorUserId, reload);
  async function invite(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const values = new FormData(event.currentTarget);
    const parsed = invitationSchema.safeParse({ email: values.get("email"), role: values.get("invitationRole"), operationId: operation.journal?.operationId ?? crypto.randomUUID() });
    if (!parsed.success) { operation.setError(managementFormError(parsed.error, "invite")); return; }
    await operation.run("invite", parsed.data);
  }
  return <div className="space-y-6">
    <h1 className="font-brand text-3xl font-bold">Personal y permisos</h1><p>Usa cuentas individuales. Cada empleado ingresa con su correo y contraseña.</p>
    <ManagementFeedback operation={operation} />
    <Button disabled={operation.pending || !!operation.journal} aria-expanded={inviting || operation.journal?.kind==="invite"} onClick={()=>setInviting(!inviting)}>{inviting?"Cancelar invitación":"Invitar personal"}</Button>
    {(inviting || operation.journal?.kind==="invite") && <form method="post" onSubmit={invite} noValidate className="space-y-4 rounded-card border border-brand-border bg-brand-surface p-4 md:p-6">
      <p>Atención registra sellos y canjes. Responsable también gestiona la carta, la configuración y los accesos.</p>
      <fieldset disabled={managementBlocked(operation, "invite")} className="space-y-4">
        <TextField id="email" name="email" type="email" autoComplete="off" label="Correo del empleado" maxLength={254} required />
        <SelectField id="invitationRole" name="invitationRole" label="Rol inicial"><option value="attendant">Atención</option><option value="manager">Responsable</option></SelectField>
      </fieldset>
      <SubmitButton label={operation.journal?.kind === "invite" ? "Revisar invitación pendiente" : "Enviar invitación"} pendingLabel="Preparando y verificando invitación…" pending={operation.pending && operation.journal?.kind === "invite"} disabled={managementBlocked(operation, "invite")} />
    </form>}
    <ul className="grid gap-4 lg:grid-cols-2">{staff.map((employee) => <li key={employee.id} className="space-y-3 rounded-card border border-brand-border bg-brand-surface p-4">
      <h2 className="break-all text-xl font-bold">{employee.email ?? employee.id}</h2><p>{employee.role === "manager" ? "Responsable" : "Atención"} · {employee.deleted ? "Retirado" : employee.active ? "Acceso autorizado" : "Acceso desactivado"}</p>
      {employee.invitationStatus === "pending" && <p>Invitación pendiente. Revisa el envío antes de invitar otra vez.</p>}
      {employee.invitationStatus === "sent" && <p>Invitación enviada; el empleado debe completar su acceso.</p>}
      <Button variant="secondary" disabled={operation.pending || operation.journal !== null} aria-expanded={selectedId===employee.id} onClick={()=>setSelectedId(selectedId===employee.id?null:employee.id)}>{selectedId===employee.id?"Cerrar permisos":"Administrar permisos"}</Button>
      {selectedId===employee.id && <StaffEditor key={employee.id+":"+employee.revision} employee={employee} operation={operation}/>}
    </li>)}</ul>
  </div>;
}
