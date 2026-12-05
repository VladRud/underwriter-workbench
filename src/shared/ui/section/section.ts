import { Component, input } from '@angular/core';

let nextId = 0;

/**
 * A page section: its title above the content, as on the mockups ("Performance Metrics", "Policies").
 * Put an `[sectionAction]` element (e.g. a "See history" link) to show it next to the title.
 */
@Component({
  selector: 'app-section',
  templateUrl: './section.html',
  host: { class: 'block scroll-mt-6' },
})
export class Section {
  readonly heading = input.required<string>();
  /** The accessible name when it should say more than the visible title ("Policies table"). */
  readonly label = input<string>();
  protected readonly headingId = `section-title-${nextId++}`;
}
