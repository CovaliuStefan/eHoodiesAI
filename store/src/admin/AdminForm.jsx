import React, { useState } from 'react';
import { createItem } from '../firebase/utils';
import './admin.css';

const defaultSizes = { XS: false, S: false, M: false, L: false, XL: false, XXL: false };

const AdminForm = () => {
    const [name, setName] = useState('');
    const [brand, setBrand] = useState('');
    const [gen, setGen] = useState('man');
    const [price, setPrice] = useState('');
    const [sale, setSale] = useState('');
    const [onSale, setOnSale] = useState(false);
    const [points, setPoints] = useState(0);
    const [primaryInGroup, setPrimaryInGroup] = useState(false);
    const [groupId, setGroupId] = useState('');
    const [color, setColor] = useState('');
    const [colorname, setColorname] = useState('');
    const [category, setCategory] = useState('');
    const [colors, setColors] = useState('');
    const [image, setImage] = useState('');
    const [sizes, setSizes] = useState(defaultSizes);
    const [keywordsText, setKeywordsText] = useState('');
    const [message, setMessage] = useState(null); // { type: 'ok' | 'error', text }
    const [saving, setSaving] = useState(false);

    const handleSizeChange = (key) => {
        setSizes(prev => ({ ...prev, [key]: !prev[key] }));
    };

    const parseKeywords = (text) => {
        const lines = text.split(/\r?\n/).map(l => l.trim()).filter(Boolean);
        const obj = {};
        lines.forEach(line => {
            const parts = line.split(':').map(p => p.trim());
            if (parts[0]) {
                const score = parts[1] ? Number(parts[1]) || 0 : 1;
                obj[parts[0]] = score;
            }
        });
        return obj;
    };

    const reset = () => {
        setName(''); setBrand(''); setGen('man'); setPrice(''); setSale(''); setOnSale(false);
        setPoints(0); setPrimaryInGroup(false); setGroupId(''); setColor(''); setColorname('');
        setCategory(''); setColors(''); setImage(''); setSizes(defaultSizes); setKeywordsText('');
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        const baseItem = {
            name,
            brand,
            gen,
            price: Number(price) || 0,
            sale: Number(sale) || 0,
            onSale: Boolean(onSale),
            points: Number(points) || 0,
            primaryInGroup: Boolean(primaryInGroup),
            color,
            colorname,
            category: category.split(',').map(s => s.trim()).filter(Boolean),
            colors: colors.split(',').map(s => s.trim()).filter(Boolean),
            image: image.split(',').map(s => s.trim()).filter(Boolean),
            size: sizes,
            keywords: parseKeywords(keywordsText)
        };

        const item = primaryInGroup ? baseItem : { ...baseItem, groupId: groupId.trim() || undefined };

        setSaving(true);
        setMessage(null);
        const res = await createItem(item);
        setSaving(false);
        if (res.success) {
            setMessage({ type: 'ok', text: `Product created with id ${res.id}.` });
            reset();
        } else {
            setMessage({ type: 'error', text: 'Could not create the product. Check the browser console.' });
        }
    };

    return (
        <section className="admin__panel" aria-labelledby="create-title">
            <h2 id="create-title">Create a product</h2>
            <form onSubmit={handleSubmit} className="admin-form" aria-busy={saving}>
                <div className="field full"><label htmlFor="a-name">Name</label><input id="a-name" className="input" value={name} onChange={e => setName(e.target.value)} required /></div>
                <div className="field"><label htmlFor="a-brand">Brand</label><input id="a-brand" className="input" value={brand} onChange={e => setBrand(e.target.value)} /></div>
                <div className="field"><label htmlFor="a-gen">Gender</label>
                    <select id="a-gen" className="input" value={gen} onChange={e => setGen(e.target.value)}>
                        <option value="man">man</option>
                        <option value="woman">woman</option>
                        <option value="child">child</option>
                    </select>
                </div>
                <div className="field"><label htmlFor="a-price">Price (lei)</label><input id="a-price" className="input" type="number" min="0" value={price} onChange={e => setPrice(e.target.value)} /></div>
                <div className="field"><label htmlFor="a-sale">Sale price (lei)</label><input id="a-sale" className="input" type="number" min="0" value={sale} onChange={e => setSale(e.target.value)} /></div>
                <label className="admin-check"><input type="checkbox" checked={onSale} onChange={e => setOnSale(e.target.checked)} /> On sale</label>
                <div className="field"><label htmlFor="a-points">Points (sort order)</label><input id="a-points" className="input" type="number" value={points} onChange={e => setPoints(e.target.value)} /></div>

                <label className="admin-check full">
                    <input type="checkbox" checked={primaryInGroup} onChange={e => setPrimaryInGroup(e.target.checked)} />
                    Primary item in its group
                </label>

                {!primaryInGroup && (
                    <div className="field full">
                        <label htmlFor="a-group">Group ID</label>
                        <input id="a-group" className="input" value={groupId} onChange={e => setGroupId(e.target.value)}
                            placeholder="Id of the group this color belongs to" required aria-describedby="a-group-hint" />
                        <p id="a-group-hint" className="field__hint">Needed when the product is not the primary one of its group.</p>
                    </div>
                )}

                <div className="field"><label htmlFor="a-color">Color (hex)</label><input id="a-color" className="input" value={color} onChange={e => setColor(e.target.value)} placeholder="000000" /></div>
                <div className="field"><label htmlFor="a-colorname">Color name</label><input id="a-colorname" className="input" value={colorname} onChange={e => setColorname(e.target.value)} placeholder="black" /></div>
                <div className="field full"><label htmlFor="a-category">Category (comma separated)</label><input id="a-category" className="input" value={category} onChange={e => setCategory(e.target.value)} placeholder="imbracaminte, sweat, hanorace" /></div>
                <div className="field"><label htmlFor="a-colors">Group colors (comma separated hex)</label><input id="a-colors" className="input" value={colors} onChange={e => setColors(e.target.value)} /></div>
                <div className="field"><label htmlFor="a-image">Images (comma separated paths)</label><input id="a-image" className="input" value={image} onChange={e => setImage(e.target.value)} placeholder="/images/hoodie3.jpg" /></div>

                <fieldset className="admin-sizes full">
                    <legend>Sizes in stock</legend>
                    {Object.keys(sizes).map(sz => (
                        <label key={sz} className="admin-size">
                            <input type="checkbox" checked={sizes[sz]} onChange={() => handleSizeChange(sz)} />
                            <span>{sz}</span>
                        </label>
                    ))}
                </fieldset>

                <div className="field full">
                    <label htmlFor="a-keywords">Keywords (one per line, word:score)</label>
                    <textarea id="a-keywords" className="input" value={keywordsText} onChange={e => setKeywordsText(e.target.value)} rows={6} />
                </div>

                {message && <p className={`admin-note admin-note--${message.type} full`} role={message.type === 'error' ? 'alert' : 'status'}>{message.text}</p>}

                <div className="admin-actions full">
                    <button type="submit" className="btn" disabled={saving} aria-busy={saving}>{saving ? 'Creating' : 'Create product'}</button>
                    <button type="button" className="btn btn--ghost" onClick={reset}>Reset</button>
                </div>
            </form>
        </section>
    );
};

export default AdminForm;
