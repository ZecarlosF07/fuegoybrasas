import type { TextFieldProps } from "@/components/ui/types/field";

export type CardPhoneFieldProps = Pick<TextFieldProps, "id" | "autoComplete" | "disabled" | "error"> & {
  label?: string;
};
