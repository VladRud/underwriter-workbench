// Its own entry point for the shell (the account route's resolver reaches the account entity, whose winnability dots
// use it): importing the @shared/ui barrel there would pull every shared component into the initial bundle.
export { DotScale } from './dot-scale';
