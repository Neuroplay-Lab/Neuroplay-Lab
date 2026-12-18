// All archive assets live under /public/rolling-well/ so they can't collide with the host site's files.
// If the host site uses a basePath, set NEXT_PUBLIC_BASE_PATH to match (plain <img>/<video> tags don't get it automatically).
export const ASSET_BASE = `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/rolling-well`;
export const asset = (p: string) => `${ASSET_BASE}/${p.replace(/^\//, "")}`;
