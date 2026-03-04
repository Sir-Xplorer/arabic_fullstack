
const mapping: Record<string, string> = {
  'a': 'ا',
  'b': 'ب',
  't': 'ت',
  'v': 'ث',
  'j': 'ج',
  'H': 'ح',
  'x': 'خ',
  'd': 'د',
  'r': 'ر',
  'z': 'ز',
  's': 'س',
  'c': 'ش',
  'S': 'ص',
  'D': 'ض',
  'T': 'ط',
  'Z': 'ظ',
  'E': 'ع',
  'g': 'غ',
  'f': 'ف',
  'q': 'ق',
  'k': 'ك',
  'l': 'ل',
  'm': 'م',
  'n': 'ن',
  'h': 'ه',
  'w': 'و',
  'y': 'ي',
  'p': 'ة',
  'i': 'ي',
  'u': 'و',
  'o': 'و',
  ' ': ' ',
  ',': '،',
  '?': '؟',
};

/**
 * Transliterates a single character or string based on phonetic mapping.
 * This is a simple 1:1 mapping for demonstration; complex rules could be added.
 */
export const transliterateToArabic = (text: string): string => {
  return text
    .split('')
    .map(char => mapping[char] || char)
    .join('');
};

export const phoneticHint = "a=ا, b=ب, t=ت, s=س, j=ج, h=ه, m=م...";
