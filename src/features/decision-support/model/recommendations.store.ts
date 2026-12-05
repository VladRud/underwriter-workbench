import { inject, Injectable } from '@angular/core';
import { AccountStore } from '@entities/account';
import { RecommendationApi, RecommendationStatus } from '@entities/recommendation';
import { OptimisticService } from '@shared/lib';

/** The account's recommendations and applying them. The Recommendations block provides it. */
@Injectable()
export class RecommendationsStore {
  private readonly api = inject(RecommendationApi);
  /** The request, for the block's loading and error states. */
  readonly recommendations = this.api.list(inject(AccountStore).id);
  private readonly writes = new OptimisticService(this.recommendations);

  /** Whether the recommendation is being applied. */
  isPending(id: number): boolean {
    return this.writes.isPending(id);
  }

  /** Shows it applied at once; takes it back if the server refuses. */
  apply(id: number): Promise<boolean> {
    const changes = { status: RecommendationStatus.Applied };
    return this.writes.patch(id, changes, this.api.update(id, changes));
  }
}
