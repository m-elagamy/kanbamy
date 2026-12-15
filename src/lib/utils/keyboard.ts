export function isEditableTarget(target: EventTarget | null): boolean {
  const element = target as HTMLElement | null;
  return Boolean(
    element?.isContentEditable ||
      /^(INPUT|TEXTAREA|SELECT)$/.test(element?.tagName ?? ""),
  );
}

export function hasOpenDialog(): boolean {
  return Boolean(
    document.querySelector('[role="dialog"], [role="alertdialog"]'),
  );
}
