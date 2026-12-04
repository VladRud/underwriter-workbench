import { TestBed } from '@angular/core/testing';

import { Pager } from './pager';

describe('Pager', () => {
  const render = (page: number, pageCount: number) => {
    const fixture = TestBed.createComponent(Pager);
    fixture.componentRef.setInput('page', page);
    fixture.componentRef.setInput('pageCount', pageCount);
    fixture.componentRef.setInput('label', 'Pages');
    fixture.detectChanges();
    const asked: number[] = [];
    fixture.componentInstance.pageChange.subscribe((n) => asked.push(n));
    const button = (name: string) =>
      [...(fixture.nativeElement as HTMLElement).querySelectorAll('button')].find(
        (b) => b.textContent?.trim() === name,
      );
    return { fixture, asked, button };
  };

  it('asks for the page before and after', () => {
    const { asked, button } = render(2, 3);
    button('Previous')?.click();
    button('Next')?.click();
    expect(asked).toEqual([1, 3]);
  });

  it('goes from a page past the end to the last page there is, even when there is only one', () => {
    const { asked, button } = render(7, 2);
    button('Previous')?.click();
    expect(asked).toEqual([2]);

    const single = render(7, 1);
    single.button('Previous')?.click();
    expect(single.asked).toEqual([1]);
  });

  it('hides on the only page there is', () => {
    const { fixture } = render(1, 1);
    expect((fixture.nativeElement as HTMLElement).querySelector('nav')).toBeNull();
  });
});
