import { compileMask, vdUnmask } from './mask';

const phone = '+38 (000) 000-00-00';
const full = '+38 (067) 123-45-67';
const selection = (value: string, start = value.length, end = start) => ({ value, start, end });

it.each([
  [phone, full, full, '0671234567'],
  [phone, '+380671234567', full, '0671234567'],
  [phone, '380671234567', full, '0671234567'],
  [phone, '38 067 123 45 67', full, '0671234567'],
  [phone, '3806712345', '+38 (380) 671-23-45', '3806712345'],
  [phone, '067 123 45 67', full, '0671234567'],
  [phone, '0671234567', full, '0671234567'],
  [phone, '+38 (', '', ''],
  [phone, '0', '+38 (0', '0'],
  [phone, '067', '+38 (067', '067'],
  ['00.00.0000', '1x20120265', '12.01.2026', '12012026'],
  ['0000 0000 0000 0000', '12345678', '1234 5678', '12345678'],
  ['aa-**', '1Ї界?١ع', 'Ї界-١ع', 'Ї界١ع'],
  ['a0', '𐐀３', '𐐀３', '𐐀３'],
  ['\\0\\a\\*00!', '0a*12!', '0a*12!', '12'],
  ['00\\\\00', '1234', '12\\34', '1234'],
  ['00\\', '12', '12\\', '12'],
  ['---', '123', '', ''],
  ['', 'abc', '', ''],
])('formats %s from %s', (pattern, input, expected, raw) => {
  const mask = compileMask(pattern);
  expect(mask.normalize(selection(input))).toEqual(selection(expected));
  expect(vdUnmask(expected, pattern)).toBe(raw);
  expect(mask.normalize(selection(expected)).value).toBe(expected);
});

it.each([
  ['12.34', 3, 3, '12.34'.replace('.', ''), 'deleteContentBackward', '13.4', 1],
  ['12.34', 2, 2, '1234', 'deleteContentForward', '12.4', 2],
  ['12.34', 1, 1, '192.34', 'insertText', '19.23', 2],
  ['12.34', 1, 4, '184', 'insertFromPaste', '18.4', 2],
  ['12.34', 1, 4, '14', 'deleteByCut', '14', 1],
  ['12.34', 2, 3, '1234', 'deleteByCut', '12.34', 2],
  ['12.34', 0, 5, '', 'deleteByCut', '', 0],
  ['12.34', 3, 3, '12.x34', 'insertText', '12.34', 3],
  ['12', 2, 2, '123', 'insertText', '12.3', 4],
  ['12', 2, 2, '1234', 'insertFromDrop', '12.34', 5],
  ['12', 0, 0, '9876', 'insertReplacementText', '98.76', 5],
])('edits %s at %i:%i with %s', (old, start, end, value, type, expected, caret) => {
  expect(compileMask('00.00').edit(selection(old, start, end), selection(value), type)).toEqual(
    selection(expected, caret),
  );
});

it.each([
  [full, true],
  ['0671234567', false],
  ['+38 (067', false],
  [full + '8', false],
])('checks %s', (value, valid) => {
  expect(compileMask(phone).complete(value)).toBe(valid);
});

it('deletes across a numeric prefix without promoting its digits', () => {
  const mask = compileMask(phone);
  expect(mask.edit(selection('+38 (0'), selection('+38 ('), 'deleteContentBackward')).toEqual(
    selection(''),
  );
  expect(mask.edit(selection(full, 6, 12), selection('+38 (03-45-67'), 'deleteByCut').value).toBe(
    '+38 (034) 567',
  );
});
