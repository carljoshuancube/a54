export interface ShellApi {
  onRoute(path: string): void;
}
export function initShell(api: Record<string, unknown>): ShellApi;
