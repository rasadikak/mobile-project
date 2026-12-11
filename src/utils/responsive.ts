export const TABLET_BREAKPOINT = 720;
export const AUTH_FORM_MAX_WIDTH = 440;
export const DETAILS_CONTENT_MAX_WIDTH = 760;

export function getGridColumns(screenWidth: number): number {
  return screenWidth >= TABLET_BREAKPOINT ? 2 : 1;
}
