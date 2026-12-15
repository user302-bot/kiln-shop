"use client";

import type { ComponentProps } from "react";

/** A select that submits its GET form on change, so filters work without a button. */
export function AutoSelect(props: ComponentProps<"select">) {
  return <select {...props} onChange={(e) => e.currentTarget.form?.requestSubmit()} />;
}
