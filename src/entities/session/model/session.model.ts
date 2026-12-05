export enum Role {
  Underwriter = 'underwriter',
  Viewer = 'viewer',
}

/** Why a write action is off for a viewer: the tooltip on Apply and Reply. */
export const VIEWER_HINT = "Viewers can't make changes. Switch to underwriter in the avatar menu.";
