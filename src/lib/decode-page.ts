/**
 * A fetched page's bytes as text, in the character set it declares (a `charset`
 * in its header, else in its own `<meta>`), UTF-8 when it declares none: the
 * Seimas publishes Lithuania's Constitution in windows-1257, Garant its copy of
 * Russia's in windows-1251. Pure; nothing is fetched here.
 */
export function decodePage(bytes: Uint8Array, contentType: string | null): string {
  const head = new TextDecoder("latin1").decode(bytes.slice(0, 4096));
  const declared =
    /charset=["']?([\w-]+)/i.exec(contentType ?? "")?.[1] ??
    /<meta[^>]+charset=["']?([\w-]+)/i.exec(head)?.[1];
  try {
    return new TextDecoder(declared ?? "utf-8").decode(bytes);
  } catch {
    return new TextDecoder().decode(bytes);
  }
}
