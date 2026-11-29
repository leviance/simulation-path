import type { ComponentPropsWithoutRef, ReactNode } from "react";

type Props = Omit<
  ComponentPropsWithoutRef<"fieldset">,
  "title" | "className" | "style" | "children"
> & {
  title?: string;
  children: ReactNode;
};

// The legend names the controls for both sighted readers and screen readers.
// A native fieldset also disables its descendants before hydration without JS.
export function LabControls({ title = "Điều khiển", children, ...attributes }: Props) {
  return (
    <fieldset className="lab-controls" {...attributes}>
      <legend>{title}</legend>
      <div className="lab-control-row">{children}</div>
    </fieldset>
  );
}
