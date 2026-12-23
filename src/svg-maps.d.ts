declare module '@svg-maps/ukraine' {
  export interface SvgMapLocation {
    id: string;
    name: string;
    path: string;
  }
  export interface SvgMapData {
    label: string;
    viewBox: string;
    locations: SvgMapLocation[];
  }
  const ukraineMap: SvgMapData;
  export default ukraineMap;
}
