import { Component } from '@angular/core';
import { Section } from '@shared/ui';
import { HlmBadgeImports } from '@spartan-ng/helm/badge';
import { HlmCardImports } from '@spartan-ng/helm/card';
import { HlmTabsImports } from '@spartan-ng/helm/tabs';

import { WinnabilityPanel } from './winnability-panel';

/**
 * The menu of the Account Details block, as on the mockup: the Decision Support group open, the other two groups closed.
 * Only Winnability has content yet; the counts are static.
 */
const TABS = [
  { id: 'exposure', label: 'Exposure Review & Suggested Coverage' },
  { id: 'strategy', label: 'Portfolio Strategy Alignment' },
  { id: 'brokers', label: 'Broker Analytics' },
] as const;
const CLOSED_GROUPS = [
  { label: 'Risk Assessment', count: 6 },
  { label: 'Documents and Compliance', count: 2 },
] as const;

/** Account Details: the Decision Support items as vertical tabs (arrow keys move between them) with the Winnability panel. */
@Component({
  selector: 'app-decision-support',
  imports: [WinnabilityPanel, Section, HlmBadgeImports, HlmCardImports, HlmTabsImports],
  templateUrl: './decision-support.html',
})
export class DecisionSupport {
  protected readonly tabs = TABS;
  protected readonly closedGroups = CLOSED_GROUPS;
}
