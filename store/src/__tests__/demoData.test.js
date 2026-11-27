import { getDemoProducts } from '../firebase/demoData';

const f = (operator, value) => ({ operator, value });

describe('local catalog filtering', () => {
    test('returns only primary items of the requested gender and category', async () => {
        const list = await getDemoProducts({
            gen: f('==', 'man'),
            category: f('array-contains', 'imbracaminte'),
            primaryInGroup: f('==', true),
        });
        expect(list.length).toBeGreaterThan(0);
        list.forEach(p => {
            expect(p.gen).toBe('man');
            expect(p.category).toContain('imbracaminte');
            expect(p.primaryInGroup).toBe(true);
        });
    });

    test('supports "in" for colors and combines filters', async () => {
        const list = await getDemoProducts({
            color: f('in', ['000000', 'FF0000']),
            primaryInGroup: f('==', true),
        });
        expect(list.length).toBeGreaterThan(0);
        list.forEach(p => expect(['000000', 'FF0000']).toContain(p.color));
    });

    test('filters by size availability', async () => {
        const list = await getDemoProducts({ size: f('==', 'XXL') });
        list.forEach(p => expect(p.size.XXL).toBe(true));
    });

    test('every demo product has an id, and ids are unique', async () => {
        const all = await getDemoProducts({});
        const ids = new Set(all.map(p => p.id));
        expect(all.length).toBeGreaterThan(1000);
        expect(ids.size).toBe(all.length);
    });

    test('finds products by a list of ids', async () => {
        const list = await getDemoProducts({ id: f('in', ['demo-1', 'demo-2', 'nope']) });
        expect(list.map(p => p.id).sort()).toEqual(['demo-1', 'demo-2']);
    });

    test('each group has exactly one primary item and complete product data', async () => {
        const all = await getDemoProducts({});
        const groups = {};
        all.forEach(p => {
            expect(p.name && p.brand && p.gen && p.price > 0).toBeTruthy();
            expect(p.category.length).toBe(3);
            expect(Array.isArray(p.image)).toBe(true);
            (groups[p.groupId] = groups[p.groupId] || []).push(p);
        });
        Object.values(groups).forEach(items => {
            expect(items.filter(p => p.primaryInGroup).length).toBe(1);
        });
    });
});
