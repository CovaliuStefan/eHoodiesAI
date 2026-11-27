import React, { useEffect, useState } from 'react';
import { auth, createItem } from '../firebase/utils';
import { config } from '../config';
import AdminForm from './AdminForm';
import ConfirmDialog from '../z_homepage/otherComponents/ConfirmDialog';
import { onAuthStateChanged } from 'firebase/auth';
import itemsData from './items.json';
import './admin.css';

const AdminUser = () => {
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [loading, setLoading] = useState(true);
    const [uploading, setUploading] = useState(false);
    const [progress, setProgress] = useState(0);
    const [confirmImport, setConfirmImport] = useState(false);
    const [importMessage, setImportMessage] = useState(null);

    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, (user) => {
            setIsAuthenticated(Boolean(user && user.uid === config.adminUid));
            setLoading(false);
        });
        return () => unsubscribe();
    }, []);

    // creates every product of the sample catalog in Firestore
    const handleMassUpload = async () => {
        setConfirmImport(false);
        setUploading(true);
        setProgress(0);
        setImportMessage(null);
        let failed = 0;
        // each product already carries its groupId, so they can go in small parallel batches
        const BATCH = 20;
        for (let i = 0; i < itemsData.length; i += BATCH) {
            const results = await Promise.all(itemsData.slice(i, i + BATCH).map(item => createItem(item)));
            failed += results.filter(r => !r.success).length;
            setProgress(Math.min(i + BATCH, itemsData.length));
        }
        setUploading(false);
        setImportMessage(failed
            ? { type: 'error', text: `Import finished, ${failed} products failed (see the console).` }
            : { type: 'ok', text: 'Import finished.' });
    };

    if (loading) {
        return <div className="admin__gate" role="status">Loading...</div>;
    }

    if (!isAuthenticated) {
        return (
            <div className="admin__gate">
                <div>
                    <h1>Admins only</h1>
                    <p>Log in with the admin account to open this page.</p>
                </div>
            </div>
        );
    }

    return (
        <main className="admin">
            <div className="container admin__wrap">
                <header>
                    <h1 className="admin__title">Admin</h1>
                    <p className="admin__sub">Add products to the store or load the sample catalog.</p>
                </header>

                <AdminForm />

                <section className="admin__panel" aria-labelledby="import-title">
                    <h2 id="import-title">Import the sample catalog</h2>
                    <p className="field__hint">Creates {itemsData.length} products in Firestore. Run it once, a second run creates duplicates.</p>
                    {uploading && (
                        <div role="progressbar" aria-valuemin={0} aria-valuemax={itemsData.length} aria-valuenow={progress} aria-label="Import progress" className="admin-progress">
                            <span style={{ width: `${(progress / itemsData.length) * 100}%` }} />
                        </div>
                    )}
                    {importMessage && <p className={`admin-note admin-note--${importMessage.type}`} role={importMessage.type === 'error' ? 'alert' : 'status'}>{importMessage.text}</p>}
                    <div className="admin-actions">
                        <button type="button" className="btn" disabled={uploading} aria-busy={uploading} onClick={() => setConfirmImport(true)}>
                            {uploading ? `Importing ${progress}/${itemsData.length}` : `Import ${itemsData.length} products`}
                        </button>
                    </div>
                </section>
            </div>

            <ConfirmDialog
                open={confirmImport}
                title={`Import ${itemsData.length} products?`}
                message="Running the import again creates duplicates."
                confirmLabel="Import"
                onCancel={() => setConfirmImport(false)}
                onConfirm={handleMassUpload}
            />
        </main>
    );
};

export default AdminUser;
