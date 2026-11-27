import { getProp, setProp, removeProp, changeProp, getList, toggleListValue, parseQuery } from '../utils/query';

describe('query helpers', () => {
    test('getProp does not confuse ctgr with ctgr2 or sub_ctgr1', () => {
        const q = 'gen=man&sub_ctgr1=hanorace&ctgr2=sweat&ctgr=imbracaminte';
        expect(getProp(q, 'ctgr')).toBe('imbracaminte');
        expect(getProp(q, 'ctgr2')).toBe('sweat');
        expect(getProp(q, 'sub_ctgr1')).toBe('hanorace');
    });

    test('getProp returns false for missing keys and empty input', () => {
        expect(getProp('gen=man', 'brandCat')).toBe(false);
        expect(getProp(undefined, 'gen')).toBe(false);
    });

    test('removing a category also removes the levels below it', () => {
        const q = 'gen=man&ctgr=imbracaminte&ctgr2=sweat&sub_ctgr1=hanorace';
        expect(removeProp(q, 'ctgr')).toBe('gen=man');
        expect(removeProp(q, 'ctgr2')).toBe('gen=man&ctgr=imbracaminte');
    });

    test('removing the first key keeps the query valid', () => {
        expect(removeProp('gen=man&ctgr=x', 'gen')).toBe('ctgr=x');
    });

    test('changing a parent category resets its children', () => {
        const q = 'gen=man&ctgr=imbracaminte&ctgr2=sweat&sub_ctgr1=hanorace';
        expect(changeProp(q, 'ctgr', 'incaltaminte')).toBe('gen=man&ctgr=incaltaminte');
    });

    test('toggleListValue adds and removes values from a list', () => {
        let q = 'gen=man';
        q = toggleListValue(q, 'brandCat', 'nike');
        q = toggleListValue(q, 'brandCat', 'puma');
        expect(getList(q, 'brandCat')).toEqual(['nike', 'puma']);
        q = toggleListValue(q, 'brandCat', 'nike');
        expect(getList(q, 'brandCat')).toEqual(['puma']);
        q = toggleListValue(q, 'brandCat', 'puma');
        expect(parseQuery(q)).toEqual({ gen: 'man' });
    });

    test('setProp replaces an existing value', () => {
        expect(setProp('gen=man&priceCat=0:100', 'priceCat', '50:200')).toBe('gen=man&priceCat=50:200');
    });
});
