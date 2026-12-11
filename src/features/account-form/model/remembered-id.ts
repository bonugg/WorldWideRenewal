const rememberedIdStorageKey = "worldwide-renewal:remembered-id";

export function readRememberedId() {
  if (typeof window === "undefined") {
    return "";
  }

  try {
    return window.localStorage.getItem(rememberedIdStorageKey) ?? "";
  } catch {
    return "";
  }
}

export function rememberId(id: string) {
  try {
    window.localStorage.setItem(rememberedIdStorageKey, id);
    return true;
  } catch {
    return false;
  }
}

export function forgetRememberedId() {
  try {
    window.localStorage.removeItem(rememberedIdStorageKey);
    return true;
  } catch {
    return false;
  }
}
