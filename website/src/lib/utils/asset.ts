export const ASSET_BASE_PATH = '/assets';

export function asset(name: string): string {
  return `${ASSET_BASE_PATH}/${name}`;
}