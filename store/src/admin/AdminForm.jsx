import React, { useState } from 'react';
import { createItem } from '../firebase/utils';
import './AdminUser_css.css';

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

        const res = await createItem(item);
        if (res.success) {
            alert(`Item creat cu id: ${res.id}`);
            setName(''); setBrand(''); setGen('man'); setPrice(''); setSale(''); setOnSale(false);
            setPoints(0); setPrimaryInGroup(false); setGroupId(''); setColor(''); setColorname('');
            setCategory(''); setColors(''); setImage(''); setSizes(defaultSizes); setKeywordsText('');
        } else {
            alert('Eroare la creare item. Vezi consola.');
        }
    };

    return (
        <div className="admin-form">
            <h2>Admin - Creare Item</h2>
            <form onSubmit={handleSubmit} className="admin-form-inner">
                <label className="full">Name<input value={name} onChange={e=>setName(e.target.value)} required/></label>
                <label>Brand<input value={brand} onChange={e=>setBrand(e.target.value)} /></label>
                <label>Gen
                    <select value={gen} onChange={e=>setGen(e.target.value)}>
                        <option value="man">man</option>
                        <option value="woman">woman</option>
                        <option value="child">child</option>
                    </select>
                </label>
                <label>Price<input type="number" value={price} onChange={e=>setPrice(e.target.value)} /></label>
                <label>Sale<input type="number" value={sale} onChange={e=>setSale(e.target.value)} /></label>
                <label>On Sale<input type="checkbox" checked={onSale} onChange={e=>setOnSale(e.target.checked)} /></label>
                <label>Points<input type="number" value={points} onChange={e=>setPoints(e.target.value)} /></label>

                <label>
                    Primary In Group
                    <input type="checkbox" checked={primaryInGroup} onChange={e=>setPrimaryInGroup(e.target.checked)} />
                </label>

                {!primaryInGroup && (
                    <label>
                        Group ID (set manually when not primary)
                        <input
                            value={groupId}
                            onChange={e=>setGroupId(e.target.value)}
                            placeholder="ex: group123 or existing group id"
                            required
                        />
                    </label>
                )}

                <label>Color (hex)<input value={color} onChange={e=>setColor(e.target.value)} /></label>
                <label>Color Name<input value={colorname} onChange={e=>setColorname(e.target.value)} /></label>
                <label className="full">Category (comma separated)<input value={category} onChange={e=>setCategory(e.target.value)} /></label>
                <label>Colors (comma separated hex codes)<input value={colors} onChange={e=>setColors(e.target.value)} /></label>
                <label>Images (comma separated paths)<input value={image} onChange={e=>setImage(e.target.value)} /></label>

                <fieldset className="full">
                    <legend>Sizes (toggle)</legend>
                    {Object.keys(sizes).map(sz => (
                        <label key={sz} className="size-chip">
                            <input type="checkbox" checked={sizes[sz]} onChange={()=>handleSizeChange(sz)} />
                            <span>{sz}</span>
                        </label>
                    ))}
                </fieldset>

                <label className="full">Keywords (one per line, format: word:score)
                    <textarea value={keywordsText} onChange={e=>setKeywordsText(e.target.value)} rows={6}></textarea>
                </label>

                <div className="form-actions full">
                    <button type="submit" className="btn-primary">Creeaza item</button>
                    <button type="button" className="btn-ghost" onClick={()=>{
                        setName(''); setBrand(''); setGen('man'); setPrice(''); setSale(''); setOnSale(false);
                        setPoints(0); setPrimaryInGroup(false); setGroupId(''); setColor(''); setColorname('');
                        setCategory(''); setColors(''); setImage(''); setSizes(defaultSizes); setKeywordsText('');
                    }}>Reset</button>
                </div>
            </form>
        </div>
    );
};

export default AdminForm;