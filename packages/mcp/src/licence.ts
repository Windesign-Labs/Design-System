import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { homedir, hostname } from "node:os";
import { dirname, join } from "node:path";

/*
 * Agentic DS Pro, for the MCP server. The licence is the same file the CLI keeps
 * (`npx agenticuix login`), so activating in either place unlocks both. The
 * agentic setup (design-team rules, intake, motion, principles, review
 * checklist) comes from the licence server, which checks the key with Dodo
 * Payments; it isn't in this package.
 */

export const PRICING_URL = "https://design-system.189.72.183.155.sslip.io/#/pricing";
const SERVER = (process.env.AGENTICUIX_LICENSE_SERVER ?? "https://license.design-system.189.72.183.155.sslip.io").replace(/\/$/, "");

const configHome =
    process.env.XDG_CONFIG_HOME ?? (process.platform === "win32" ? process.env.APPDATA : undefined) ?? join(homedir(), ".config");
const LICENSE_FILE = join(process.env.AGENTICUIX_CONFIG_DIR ?? join(configHome, "agenticuix"), "license.json");

export interface Licence {
    key: string;
    instanceId?: string;
    product?: string | null;
}

export function currentLicence(): Licence | undefined {
    const fromEnv = process.env.AGENTICUIX_LICENSE_KEY?.trim();
    if (fromEnv) return { key: fromEnv };
    if (!existsSync(LICENSE_FILE)) return undefined;
    try {
        const saved = JSON.parse(readFileSync(LICENSE_FILE, "utf8")) as Licence;
        return saved.key ? saved : undefined;
    } catch {
        return undefined;
    }
}

async function call(path: string, init: RequestInit = {}): Promise<{ status: number; data: Record<string, unknown> }> {
    try {
        const res = await fetch(`${SERVER}${path}`, init);
        return { status: res.status, data: (await res.json().catch(() => ({}))) as Record<string, unknown> };
    } catch {
        return { status: 0, data: { error: `Couldn't reach the Agentic DS licence server (${SERVER}).` } };
    }
}

const post = (path: string, body: unknown) =>
    call(path, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });

export async function activate(key: string): Promise<{ ok: boolean; message: string }> {
    const { status, data } = await post("/v1/license/activate", { key: key.trim(), name: `${hostname()} (windesign MCP)`.slice(0, 100) });
    if (status !== 200) return { ok: false, message: String(data.error ?? `Couldn't activate the licence (${status}).`) };
    mkdirSync(dirname(LICENSE_FILE), { recursive: true });
    writeFileSync(
        LICENSE_FILE,
        `${JSON.stringify({ key: key.trim(), instanceId: data.instanceId, product: data.product ?? null, activatedAt: new Date().toISOString() }, null, 2)}\n`,
        { mode: 0o600 },
    );
    rulesCache = undefined;
    return { ok: true, message: `Agentic DS Pro is active on this computer${data.product ? ` (${String(data.product)})` : ""}. Pro components install with npx agenticuix@latest add <name>.` };
}

export async function status(): Promise<{ licensed: boolean; valid: boolean; product?: string | null }> {
    const lic = currentLicence();
    if (!lic) return { licensed: false, valid: false };
    const { data } = await post("/v1/license/status", { key: lic.key, ...(lic.instanceId ? { instanceId: lic.instanceId } : {}) });
    return { licensed: true, valid: data.valid === true, product: lic.product };
}

export async function deactivate(): Promise<string> {
    const lic = currentLicence();
    if (!lic || !existsSync(LICENSE_FILE)) return "No licence is saved on this computer.";
    if (lic.instanceId) await post("/v1/license/deactivate", { key: lic.key, instanceId: lic.instanceId });
    rmSync(LICENSE_FILE, { force: true });
    rulesCache = undefined;
    return "Logged out. This computer's Pro seat is free again.";
}

export const NEEDS_PRO =
    "This is part of Agentic DS Pro (the agentic setup: design-team rules, intake, motion and principles, review checklist and visual check). " +
    `Ask the person for their Agentic DS Pro licence key and call activate_license with it, or point them to ${PRICING_URL}. ` +
    "Free components still work: search_components, get_component and get_rules.";

let rulesCache: Record<string, string> | undefined;

/** The design-team rule files, from the licence server. Undefined without a valid licence. */
export async function teamRules(): Promise<{ rules?: Record<string, string>; error?: string }> {
    if (rulesCache) return { rules: rulesCache };
    const lic = currentLicence();
    if (!lic) return { error: NEEDS_PRO };
    const { status: code, data } = await call("/v1/pro/rules.json", {
        headers: { authorization: `Bearer ${lic.key}`, ...(lic.instanceId ? { "x-license-instance": lic.instanceId } : {}) },
    });
    if (code !== 200) return { error: `${String(data.error ?? `The licence server answered ${code}.`)} ${PRICING_URL}` };
    rulesCache = data.contents as Record<string, string>;
    return { rules: rulesCache };
}
