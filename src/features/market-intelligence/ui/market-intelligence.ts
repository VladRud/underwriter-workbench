import { Component, inject } from '@angular/core';
import { NewsApi, NewsSeverity } from '@entities/news';
import { BlockState, StatusDot, Tone } from '@shared/ui';
import { HlmCardImports } from '@spartan-ng/helm/card';
import { HlmSeparatorImports } from '@spartan-ng/helm/separator';

/** The latest market news; the dot colour repeats the severity that screen readers hear. */
@Component({
  selector: 'app-market-intelligence',
  imports: [BlockState, StatusDot, HlmCardImports, HlmSeparatorImports],
  templateUrl: './market-intelligence.html',
})
export class MarketIntelligence {
  protected readonly news = inject(NewsApi).latest();
  protected readonly tone: Record<NewsSeverity, Tone> = {
    [NewsSeverity.High]: Tone.Danger,
    [NewsSeverity.Medium]: Tone.Warning,
    [NewsSeverity.Info]: Tone.Brand,
  };
}
