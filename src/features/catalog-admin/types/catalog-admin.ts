import type { z } from "zod";

import type { CATALOG_ENTITY_TYPES } from "../constants";
import type { adminCatalogSchema, catalogChangeSchema } from "../validation/schemas";

export type CatalogEntityType = typeof CATALOG_ENTITY_TYPES[number];
export type AdminCatalog = z.infer<typeof adminCatalogSchema>;
export type CatalogChange = z.infer<typeof catalogChangeSchema>;
export type AdminRow = { id?: string; item_id?: string; group_id?: string; revision: number; deleted_at: string | null; delete_reason?: string | null; [field: string]: unknown };
export type PreviewProps = { row:AdminRow; catalog:AdminCatalog; id:string };
export type PhotoProps = { small?:boolean; path:unknown; slug:unknown };
export type SummaryProps = { catalog: AdminCatalog | null };
export type Product = AdminCatalog["items"][number];
export type BundleProps = { catalog:AdminCatalog; lines:string[]; onChange:(lines:string[])=>void; disabled:boolean; id:string };
export type ItemTab = "Composición" | "Datos" | "Precios" | "Opciones" | "Foto" | "Publicación" | "Vista previa" | "Promoción";
export type BulkProps = CatalogTools & { mode:string; close:()=>void; dirty:(value:boolean)=>void };
export type CatalogTools = { catalog: AdminCatalog; items: Product[]; disabled: boolean; actor: string; saved: EntityEditorProps["onSaved"]; busy: EntityEditorProps["onBusyChange"] };
export type AdminPanelProps = { section?: string; initial: AdminCatalog; actorUserId: string };
export type EntitySelection = { entityType: CatalogEntityType; entityId: string; row: AdminRow; creating?: boolean };
export type EntityEditorProps = { tab: ItemTab; switchTab: (tab: ItemTab) => void; dirty: (flag: boolean) => void; selection: EntitySelection; catalog: AdminCatalog; actorUserId: string; onSaved: (message?: string) => Promise<void>; onBusyChange: (busy: boolean) => void };
export type FieldDefinition = { name: string; label: string; kind?: "boolean" | "textarea" | "money" | "number" | "select" | "weekdays" | "datetime"; options?: ReadonlyArray<{ value: string; label: string }>; help?: string };
export type FieldsProps = { publication?: boolean; entityType: CatalogEntityType; row: AdminRow; disabled: boolean; errors?: Record<string, string[]>; creating?: boolean; catalog: AdminCatalog };
export type Journal = { actorUserId: string; operationId: string; fingerprint: string; entityId: string; entityType: CatalogEntityType | "payment_method" | "delivery_zone"; configRevision?: number; expectedRevision: number; createdAt: number; kind: "save" | "delete" | "restore" };
export type ImageEditorProps = { slug: string; itemId: string; actorUserId: string; currentPath: string | null; disabled: boolean; onAssociate: (path: string | null) => Promise<void>; onBusyChange: (busy: boolean) => void };
export type RelatedRecordsProps = { web: (product:Product)=>void; tab: ItemTab; catalog: AdminCatalog; itemId: string; showDeleted: boolean; disabled: boolean; onSelect: (selection: EntitySelection) => void; onCreate: (type: CatalogEntityType, parent: string) => void };
export type CatalogListProps = CatalogTools & { showHistory: (value:boolean)=>void; section: string; compact: boolean; duplicate: (item: Product) => void; tools: (mode: string, rows: Product[]) => void; showDeleted: boolean; onSelect: (selection: EntitySelection) => void };
