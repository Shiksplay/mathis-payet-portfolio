/**
 * Duree de l'intro (traversee du champ, revelation du chateau, katana), en
 * secondes. Partagee entre la camera 3D (`three/introPath.ts`), le chateau et
 * l'overlay de l'intro.
 *
 * Module VOLONTAIREMENT sans dependance : l'overlay vit dans le bundle
 * principal, et importer `introPath` (qui depend de three) y tirerait tout
 * three.js au lieu de le laisser dans le chunk paresseux de la scene.
 */
export const INTRO_DURATION = 11
