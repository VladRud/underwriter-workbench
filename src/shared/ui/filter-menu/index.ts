// Its own entry point, not in the @shared/ui barrel: the menu pulls in the CDK overlay,
// and the barrel is part of the initial bundle (the shell uses it).
export { FilterMenu } from './filter-menu';
