/** Reference mockup dimensions, in CSS pixels. All UI geometry is expressed
 * in these units and scaled uniformly so spacing stays faithful on any screen. */
export const DESIGN_WIDTH = 306;
export const DESIGN_HEIGHT = 680;

export function getDesignScale(width: number, height: number): number {
  return Math.min(width / DESIGN_WIDTH, height / DESIGN_HEIGHT);
}
