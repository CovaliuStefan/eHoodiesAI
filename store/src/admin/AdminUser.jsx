import React, { useEffect, useState } from 'react';
import { auth, createItem } from '../firebase/utils';
import AdminForm from './AdminForm';
import { onAuthStateChanged } from 'firebase/auth';
import itemsData from './items.json'; 
import './AdminUser_css.css';

const AdminUser = () => {
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [loading, setLoading] = useState(true);
    const [uploading, setUploading] = useState(false);

    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, (user) => {
            if (user && user.uid === process.env.REACT_APP_ADMIN_UID) {
                setIsAuthenticated(true);
            } else {
                setIsAuthenticated(false);
            }
            setLoading(false);
        });

        return () => unsubscribe();
    }, []);

    // Functia care apeleaza crearea elementelor in masa
    const handleMassUpload = async () => {
        if (!window.confirm(`Incarci ${itemsData.length} produse ierarhizate. Continui?`)) return;
        
        setUploading(true);
        for (const item of itemsData) {
            const res = await createItem(item);
            if (!res.success) console.error("Eroare la crearea itemului:", item.name);
        }
        setUploading(false);
        alert("Import finalizat cu succes!");
    };

    if (loading) {
        return <div>Loading...</div>;
    }

    return (
        <div className="admin-user-container">
            {isAuthenticated ? (
                <>
                    <AdminForm />
                    <div style={{ textAlign: 'center', padding: '20px', borderTop: '2px solid #FFA500' }}>
                        <button 
                            onClick={handleMassUpload} 
                            disabled={uploading}
                            style={{ backgroundColor: '#FFA500', color: 'black', padding: '15px 30px', fontWeight: 'bold', cursor: 'pointer', borderRadius: '5px', border: 'none' }}
                        >
                            {uploading ? "Se importa..." : "Importa 300 Iteme Ierarhizate"}
                        </button>
                    </div>
                </>
            ) : (
                <div>You are not authorized to access this page.</div>
            )}
        </div>
    );
};

export default AdminUser;