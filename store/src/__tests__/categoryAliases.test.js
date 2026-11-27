import { resolveCategory } from '../utils/categoryAliases';
import { categoryLabel } from '../utils/categoryLabels';

describe('menu sections that are not real categories', () => {
    test('New in, Outfits and Brands show everything of that gender', () => {
        ['noutati', 'outfituri', 'branduri'].forEach(ctgr => {
            expect(resolveCategory({ gen: 'man', ctgr })).toEqual({ category: null, onSale: false });
        });
    });

    test('Sale only asks for products on sale', () => {
        expect(resolveCategory({ gen: 'woman', ctgr: 'reduceri' })).toEqual({ category: null, onSale: true });
        // a group inside Sale is a normal category, still limited to sale items
        expect(resolveCategory({ gen: 'woman', ctgr: 'reduceri', ctgr2: 'sweat' })).toEqual({ category: 'sweat', onSale: true });
    });

    test('a normal section uses its deepest level', () => {
        expect(resolveCategory({ gen: 'man', ctgr: 'imbracaminte' }).category).toBe('imbracaminte');
        expect(resolveCategory({ gen: 'man', ctgr: 'imbracaminte', ctgr2: 'sweat' }).category).toBe('sweat');
        expect(resolveCategory({ gen: 'man', ctgr: 'imbracaminte', ctgr2: 'sweat', sub: 'hanorace' }).category).toBe('hanorace');
    });

    test('gender specific names and aliases', () => {
        expect(resolveCategory({ gen: 'woman', ctgr: 'noutati', ctgr2: 'geci' }).category).toBe('geci femei');
        expect(resolveCategory({ gen: 'child', ctgr: 'noutati', ctgr2: 'geci' }).category).toBe('geci copii');
        expect(resolveCategory({ gen: 'man', ctgr: 'noutati', ctgr2: 'noutati', sub: 'blugi' }).category).toBe('jeans');
    });

    test('the "new in" group of footwear means all footwear', () => {
        expect(resolveCategory({ gen: 'man', ctgr: 'incaltaminte', ctgr2: 'noutati' }).category).toBe('incaltaminte');
        expect(resolveCategory({ gen: 'man', ctgr: 'incaltaminte', ctgr2: 'noutati', sub: 'sneaker si pantofi sport' }).category).toBe('incaltaminte');
    });
});

describe('category labels', () => {
    test('known keys are translated, unknown ones are capitalised', () => {
        expect(categoryLabel('hanorace')).toBe('Hoodies');
        expect(categoryLabel('noutati')).toBe('New in');
        expect(categoryLabel('something new')).toBe('Something new');
        expect(categoryLabel('')).toBe('');
    });
});
