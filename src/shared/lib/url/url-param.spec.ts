import { oneOf, pageNumber, text } from './url-param';

enum Color {
  Red = 'red',
  Blue = 'blue',
}

describe('url params', () => {
  it('leaves the default out of the URL', () => {
    expect(text().serialize('')).toBeNull();
    expect(oneOf(Color, null).serialize(null)).toBeNull();
    expect(oneOf(Color, Color.Red).serialize(Color.Red)).toBeNull();
    expect(pageNumber().serialize(1)).toBeNull();
  });

  it('reads junk as the default', () => {
    expect(oneOf(Color, null).parse('green')).toBeNull();
    expect(oneOf(Color, Color.Red).parse(null)).toBe(Color.Red);
    expect(oneOf(Color, Color.Red).parse('blue')).toBe(Color.Blue);
    for (const raw of ['0', '-3', '2.5', 'x', null]) expect(pageNumber().parse(raw)).toBe(1);
    expect(pageNumber().parse('3')).toBe(3);
  });
});
