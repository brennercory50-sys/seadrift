import path from "node:path";

/** A configured data path is not proof that a Railway volume is mounted. */
export function insideVolume(directory: string, mount: string | undefined): boolean {
  if (!mount || !path.isAbsolute(mount) || !path.isAbsolute(directory)) return false;
  const relative = path.relative(path.resolve(mount), path.resolve(directory));
  return relative === "" || (!path.isAbsolute(relative) && relative !== ".." && !relative.startsWith(".."+path.sep));
}
