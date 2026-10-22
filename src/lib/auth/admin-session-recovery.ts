export const ADMIN_SESSION_EXPIRED_EVENT = "trevorbeats:admin-session-expired";

const ADMIN_SESSION_DRAFT_KEY = "trevorbeats-admin-session-draft";

type DraftField = {
  index: number;
  id?: string;
  name?: string;
  nameIndex?: number;
  tag: "input" | "textarea" | "select";
  type?: string;
  value?: string;
  checked?: boolean;
};

type AdminSessionDraft = {
  route: string;
  fields: DraftField[];
  fileInputCount: number;
  savedAt: number;
};

function isFormControl(
  element: Element
): element is HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement {
  return (
    element instanceof HTMLInputElement ||
    element instanceof HTMLTextAreaElement ||
    element instanceof HTMLSelectElement
  );
}

export function saveAdminSessionDraft(route: string) {
  if (typeof window === "undefined") return;

  const controls = Array.from(
    document.querySelectorAll("input, textarea, select")
  ).filter(isFormControl);

  const nameOccurrences = new Map<string, number>();
  let fileInputCount = 0;

  const fields = controls.flatMap<DraftField>((control, index) => {
    if (control instanceof HTMLInputElement) {
      if (control.type === "password") return [];

      if (control.type === "file") {
        if (control.files?.length) fileInputCount += 1;
        return [];
      }
    }

    const name = control.name || undefined;
    const nameIndex = name ? nameOccurrences.get(name) ?? 0 : undefined;

    if (name) {
      nameOccurrences.set(name, (nameIndex ?? 0) + 1);
    }

    const field: DraftField = {
      index,
      id: control.id || undefined,
      name,
      nameIndex,
      tag: control.tagName.toLowerCase() as DraftField["tag"],
      type:
        control instanceof HTMLInputElement ? control.type : undefined,
    };

    if (
      control instanceof HTMLInputElement &&
      (control.type === "checkbox" || control.type === "radio")
    ) {
      field.checked = control.checked;
    } else {
      field.value = control.value;
    }

    return [field];
  });

  const draft: AdminSessionDraft = {
    route,
    fields,
    fileInputCount,
    savedAt: Date.now(),
  };

  sessionStorage.setItem(ADMIN_SESSION_DRAFT_KEY, JSON.stringify(draft));
}

function readDraft(): AdminSessionDraft | null {
  if (typeof window === "undefined") return null;

  const stored = sessionStorage.getItem(ADMIN_SESSION_DRAFT_KEY);
  if (!stored) return null;

  try {
    const draft = JSON.parse(stored) as AdminSessionDraft;

    if (Date.now() - draft.savedAt > 24 * 60 * 60 * 1000) {
      sessionStorage.removeItem(ADMIN_SESSION_DRAFT_KEY);
      return null;
    }

    return draft;
  } catch {
    sessionStorage.removeItem(ADMIN_SESSION_DRAFT_KEY);
    return null;
  }
}

function setControlValue(
  control: HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement,
  field: DraftField
) {
  if (
    control instanceof HTMLInputElement &&
    (control.type === "checkbox" || control.type === "radio")
  ) {
    const setter = Object.getOwnPropertyDescriptor(
      HTMLInputElement.prototype,
      "checked"
    )?.set;
    setter?.call(control, Boolean(field.checked));
  } else if (field.value !== undefined) {
    const prototype =
      control instanceof HTMLInputElement
        ? HTMLInputElement.prototype
        : control instanceof HTMLTextAreaElement
          ? HTMLTextAreaElement.prototype
          : HTMLSelectElement.prototype;
    const setter = Object.getOwnPropertyDescriptor(prototype, "value")?.set;
    setter?.call(control, field.value);
  }

  control.dispatchEvent(new Event("input", { bubbles: true }));
  control.dispatchEvent(new Event("change", { bubbles: true }));
}

function findControl(field: DraftField) {
  const controls = Array.from(
    document.querySelectorAll("input, textarea, select")
  ).filter(isFormControl);

  if (field.id) {
    const byId = document.getElementById(field.id);
    if (byId && isFormControl(byId)) return byId;
  }

  if (field.name) {
    const matches = controls.filter((control) => control.name === field.name);
    const byName = matches[field.nameIndex ?? 0];
    if (byName) return byName;
  }

  const fallback = controls[field.index];
  if (
    fallback &&
    fallback.tagName.toLowerCase() === field.tag &&
    (!(fallback instanceof HTMLInputElement) || fallback.type === field.type)
  ) {
    return fallback;
  }

  return null;
}

export function restoreAdminSessionDraft(route: string) {
  const draft = readDraft();
  if (!draft || draft.route !== route) {
    return { restored: 0, pending: 0, fileInputCount: 0 };
  }

  const pendingFields: DraftField[] = [];
  let restored = 0;

  for (const field of draft.fields) {
    const control = findControl(field);

    if (!control) {
      pendingFields.push(field);
      continue;
    }

    setControlValue(control, field);
    restored += 1;
  }

  if (pendingFields.length === 0) {
    sessionStorage.removeItem(ADMIN_SESSION_DRAFT_KEY);
  } else {
    sessionStorage.setItem(
      ADMIN_SESSION_DRAFT_KEY,
      JSON.stringify({ ...draft, fields: pendingFields })
    );
  }

  return {
    restored,
    pending: pendingFields.length,
    fileInputCount: draft.fileInputCount,
  };
}

export function isSafeAdminReturnPath(path: string | null): path is string {
  return Boolean(
    path &&
      path.startsWith("/admin") &&
      !path.startsWith("//") &&
      !path.startsWith("/admin/login")
  );
}
