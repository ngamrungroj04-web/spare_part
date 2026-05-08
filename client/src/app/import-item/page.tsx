'use client';

import React, { useState } from 'react';
import { Search, Database, Server } from 'lucide-react';
import styles from './page.module.css';
import Modal from '@/components/Modal';

export default function ImportItemPage() {
    const [itemNo, setItemNo] = useState('');
    const [apiData, setApiData] = useState<any[]>([]);
    const [dbData, setDbData] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [isDbLoading, setIsDbLoading] = useState(false);
    const [error, setError] = useState('');
    const [dbError, setDbError] = useState('');
    const [hasDbSearched, setHasDbSearched] = useState(false);
    const [hasApiSearched, setHasApiSearched] = useState(false);
    const [updateProgress, setUpdateProgress] = useState('');

    const [modalConfig, setModalConfig] = useState<{
        isOpen: boolean;
        title: string;
        message: React.ReactNode;
        type: 'info' | 'confirm' | 'delete' | 'edit';
        onConfirm?: () => void;
    }>({
        isOpen: false,
        title: '',
        message: '',
        type: 'info'
    });

    // State for editing item
    const [editingItem, setEditingItem] = useState<any>(null);

    const closeModal = () => {
        setModalConfig(prev => ({ ...prev, isOpen: false }));
        setEditingItem(null);
    };

    const showModal = (title: string, message: React.ReactNode, type: 'info' | 'confirm' | 'delete' | 'edit' = 'info', onConfirm?: () => void) => {
        setModalConfig({
            isOpen: true,
            title,
            message,
            type,
            onConfirm: () => {
                if (onConfirm) onConfirm();
                // For edit type, we don't close automatically, we let the save handler do it
                if (type !== 'edit') {
                    closeModal();
                }
            }
        });
    };

    const searchDatabase = async () => {
        if (!itemNo.trim()) return;

        setIsDbLoading(true);
        setDbError('');
        setDbData([]);
        setHasDbSearched(true);

        try {
            const response = await fetch(`/api/local-stock?itemNo=${encodeURIComponent(itemNo)}`);
            if (!response.ok) {
                throw new Error('Failed to fetch data');
            }
            const data = await response.json();
            setDbData(Array.isArray(data) ? data : []);
        } catch (err) {
            console.error(err);
            setDbError('Failed to fetch data from Database');
        } finally {
            setIsDbLoading(false);
        }
    };

    const searchAS400 = async () => {
        if (!itemNo.trim()) return;

        setIsLoading(true);
        setError('');
        setApiData([]);
        setHasApiSearched(true);

        try {
            const response = await fetch(`/api/external-stock?itemNo=${encodeURIComponent(itemNo)}`);
            if (!response.ok) {
                throw new Error('Failed to fetch data');
            }
            const data = await response.json();

            // Handle { Data: [...] } structure from API
            let dataArray: any[] = [];
            if (data.Data && Array.isArray(data.Data)) {
                dataArray = data.Data;
            } else if (Array.isArray(data)) {
                dataArray = data;
            } else if (data) {
                dataArray = [data];
            }

            setApiData(dataArray);
        } catch (err) {
            console.error(err);
            setError('Failed to fetch data from AS400');
        } finally {
            setIsLoading(false);
        }
    };

    const handleSearchDatabase = (e: React.FormEvent) => {
        e.preventDefault();
        if (!itemNo.trim()) {
            showModal('Warning', 'Please enter an Item Number.', 'info');
            return;
        }
        searchDatabase();
    };

    const handleSearchAS400 = () => {
        if (!itemNo.trim()) {
            showModal('Warning', 'Please enter an Item Number.', 'info');
            return;
        }
        searchAS400();
    };

    const handleSearchData = (e: React.FormEvent) => {
        e.preventDefault();
        if (!itemNo.trim()) {
            showModal('Warning', 'Please enter an Item Number.', 'info');
            return;
        }
        searchDatabase();
        searchAS400();
    };

    const handleAddToDatabase = (item: any) => {
        showModal(
            'Confirm Addition',
            `Are you sure you want to add ${item.ITEM_NO} to the local database?`,
            'confirm',
            async () => {
                try {
                    const response = await fetch('/api/local-stock', {
                        method: 'POST',
                        headers: {
                            'Content-Type': 'application/json',
                        },
                        body: JSON.stringify(item),
                    });

                    if (!response.ok) {
                        const errorData = await response.json();
                        throw new Error(errorData.error || 'Failed to add item to database');
                    }

                    showModal('Success', 'Item added to database successfully!', 'info');
                    // Refresh local database search if itemNo matches
                    if (itemNo) {
                        searchDatabase();
                    }
                } catch (err: any) {
                    console.error(err);
                    showModal('Error', `Failed to add item to database: ${err.message}`, 'info');
                }
            }
        );
    };

    const handleDelete = (itemNoToDelete: string) => {
        showModal(
            'Confirm Deletion',
            `Are you sure you want to delete item ${itemNoToDelete} from the local database?`,
            'delete',
            async () => {
                try {
                    const response = await fetch(`/api/local-stock?itemNo=${encodeURIComponent(itemNoToDelete)}`, {
                        method: 'DELETE',
                    });

                    if (!response.ok) {
                        const errorData = await response.json();
                        throw new Error(errorData.error || 'Failed to delete item');
                    }

                    showModal('Success', 'Item deleted successfully!', 'info');
                    // Refresh local database search
                    if (itemNo) {
                        searchDatabase();
                    }
                } catch (err: any) {
                    console.error(err);
                    showModal('Error', `Failed to delete item: ${err.message}`, 'info');
                }
            }
        );
    };


    const handleSaveEdit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!editingItem) return;

        try {
            const payload = {
                ITEM_NO: editingItem.item_no,
                ITEM_NAME: editingItem.name_part,
                SPEC: editingItem.spec,
                MAKER: editingItem.maker,
                ACCOUNT: editingItem.account,
                SAFETY_STOCK: editingItem.safety_stock,
                ON_HAND: editingItem.on_hand,
                UNIT: editingItem.unit,
                UNIT_PRICE: editingItem.unit_price,
                MAIN_LOCATION: editingItem.location,
                REMARK: editingItem.remark,
                CL_CODE: editingItem.cl_code,
                LATEST_UPDATE_DATE: editingItem.latest_update_date,
                LATEST_UPDATE_TIME: new Date().toLocaleTimeString('en-GB', { hour12: false }),
                isManualEdit: true
            };

            const response = await fetch('/api/local-stock', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(payload),
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.error || 'Failed to update item');
            }

            closeModal();
            showModal('Success', 'Item updated successfully!', 'info');

            // Refresh local database search
            if (itemNo) {
                searchDatabase();
            }
        } catch (err: any) {
            console.error(err);
            alert(`Failed to update item: ${err.message}`);
        }
    };

    const handleEdit = (item: any) => {
        setEditingItem({ ...item });
        showModal('Edit Item', '', 'edit');
    };

    const handleUpdateAuto = () => {
        if (apiData.length === 0) return;

        showModal(
            'Confirm Auto Update',
            `Are you sure you want to update all ${apiData.length} items to the local database?`,
            'confirm',
            async () => {
                setIsLoading(true);
                let successCount = 0;
                let failCount = 0;

                try {
                    for (const item of apiData) {
                        try {
                            const response = await fetch('/api/local-stock', {
                                method: 'POST',
                                headers: {
                                    'Content-Type': 'application/json',
                                },
                                body: JSON.stringify(item),
                            });

                            if (response.ok) {
                                successCount++;
                            } else {
                                failCount++;
                                console.error(`Failed to update item ${item.ITEM_NO}`);
                            }
                        } catch (err) {
                            failCount++;
                            console.error(`Error updating item ${item.ITEM_NO}:`, err);
                        }
                    }

                    showModal('Update Complete', `Success: ${successCount}\nFailed: ${failCount}`, 'info');

                    // Refresh local database search if itemNo matches
                    if (itemNo) {
                        searchDatabase();
                    }
                } catch (err) {
                    console.error('Global update error:', err);
                    showModal('Error', 'An error occurred during the auto update process.', 'info');
                } finally {
                    setIsLoading(false);
                }
            }
        );
    };

    const handleUpdateLocalDatabase = () => {
        showModal(
            'Confirm Local Update',
            'Are you sure you want to update ALL items in the local database from the external source? This may take a while.',
            'confirm',
            async () => {
                setIsLoading(true);
                setUpdateProgress('Fetching local items...');

                try {
                    // 1. Get all local items
                    const localResponse = await fetch('/api/local-stock?getAll=true');
                    if (!localResponse.ok) throw new Error('Failed to fetch local items');
                    const localItems = await localResponse.json();

                    if (!Array.isArray(localItems) || localItems.length === 0) {
                        showModal('Info', 'No items found in local database.', 'info');
                        return;
                    }

                    let successCount = 0;
                    let failCount = 0;
                    let processedCount = 0;
                    const totalItems = localItems.length;

                    // 2. Iterate and update
                    for (const localItem of localItems) {
                        processedCount++;
                        setUpdateProgress(`Processing ${processedCount}/${totalItems}: ${localItem.item_no}`);

                        try {
                            // Fetch from external API
                            const extResponse = await fetch(`/api/external-stock?itemNo=${encodeURIComponent(localItem.item_no)}`);
                            if (!extResponse.ok) {
                                console.warn(`Failed to fetch external data for ${localItem.item_no}`);
                                failCount++;
                                continue;
                            }

                            const extData = await extResponse.json();

                            // Handle data structure similar to searchAS400
                            let dataArray: any[] = [];
                            if (extData.Data && Array.isArray(extData.Data)) {
                                dataArray = extData.Data;
                            } else if (Array.isArray(extData)) {
                                dataArray = extData;
                            } else if (extData) {
                                dataArray = [extData];
                            }

                            if (dataArray.length > 0) {
                                // Find the item that matches the local item number we are currently processing
                                const itemToUpdate = dataArray.find((d: any) => d.ITEM_NO === localItem.item_no) ||
                                    dataArray.find((d: any) => d.ITEM_NO.toUpperCase() === localItem.item_no.toUpperCase());

                                if (itemToUpdate) {
                                    const updateResponse = await fetch('/api/local-stock', {
                                        method: 'POST',
                                        headers: { 'Content-Type': 'application/json' },
                                        body: JSON.stringify(itemToUpdate),
                                    });

                                    if (updateResponse.ok) {
                                        successCount++;
                                    } else {
                                        failCount++;
                                    }
                                } else {
                                    console.warn(`No exact match found in external data for ${localItem.item_no}`);
                                    failCount++;
                                }
                            } else {
                                console.log(`No external data found for ${localItem.item_no}`);
                            }

                        } catch (err) {
                            console.error(`Error processing ${localItem.item_no}:`, err);
                            failCount++;
                        }
                    }

                    showModal('Bulk Update Complete', `Processed: ${processedCount}\nUpdated: ${successCount}\nFailed/No Data: ${failCount}`, 'info');
                    // Refresh local database search if itemNo matches
                    if (itemNo) {
                        searchDatabase();
                    }

                } catch (err: any) {
                    console.error('Bulk update error:', err);
                    showModal('Error', `An error occurred: ${err.message}`, 'info');
                } finally {
                    setIsLoading(false);
                    setUpdateProgress('');
                }
            }
        );
    };

    return (
        <div className={styles.container}>
            <header className={styles.header}>
                <h1 className={styles.title}>Import Item</h1>
            </header>

            <div className={styles.searchSection}>
                <div className={styles.inputGroup}>
                    <label htmlFor="itemNo" className={styles.label}>ITEM No.</label>
                    <div className={styles.inputWrapper}>
                        <Search size={20} className={styles.searchIcon} />
                        <input
                            id="itemNo"
                            type="text"
                            value={itemNo}
                            onChange={(e) => setItemNo(e.target.value)}
                            placeholder="Enter Item Number"
                            className={styles.input}
                        />
                    </div>
                </div>
                <div className={styles.buttonGroup}>
                    <button onClick={handleSearchData} className={styles.searchButton} disabled={isLoading || isDbLoading}>
                        <Search size={20} />
                        {isLoading || isDbLoading ? 'Searching...' : 'Search Data'}
                    </button>
                    <button onClick={handleSearchDatabase} className={`${styles.searchButton} ${styles.secondaryButton}`} disabled={isDbLoading}>
                        <Database size={20} />
                        {isDbLoading ? 'Searching...' : 'Search Database'}
                    </button>
                    <button onClick={handleSearchAS400} className={`${styles.searchButton} ${styles.secondaryButton}`} disabled={isLoading}>
                        <Server size={20} />
                        {isLoading ? 'Searching...' : 'Search AS400'}
                    </button>
                    <button
                        onClick={handleUpdateAuto}
                        className={`${styles.searchButton}`}
                        disabled={isLoading || apiData.length === 0}
                        style={{ backgroundColor: '#8b5cf6' }} // Violet color to distinguish
                    >
                        <Database size={20} />
                        {isLoading ? 'Updating...' : 'Update Auto to Database'}
                    </button>
                    <button
                        onClick={handleUpdateLocalDatabase}
                        className={`${styles.searchButton}`}
                        disabled={isLoading}
                        style={{ backgroundColor: '#f59e0b' }} // Amber color
                    >
                        <Database size={20} />
                        {isLoading && updateProgress ? updateProgress : 'Update Local Database Data'}
                    </button>
                </div>
            </div>

            {/* Local Database Results Table */}
            {(dbData.length > 0 || (hasDbSearched && !isDbLoading && !dbError)) && (
                <div className={styles.tableContainer}>
                    <h2 className={styles.sectionTitle}>Local Database Data</h2>
                    {dbData.length > 0 ? (
                        <div style={{ overflowX: 'auto' }}>
                            <table className={styles.table}>
                                <thead>
                                    <tr>
                                        <th>Item No.</th>
                                        <th>Name Part</th>
                                        <th>Spec</th>
                                        <th>Maker</th>
                                        <th>Account</th>
                                        <th>Safety Stock</th>
                                        <th>On Hand</th>
                                        <th>Unit</th>
                                        <th>Unit Price</th>
                                        <th>Location</th>
                                        <th>Remark</th>
                                        <th>CL Code</th>
                                        <th>Latest Update Date</th>
                                        <th>Latest Update Time</th>
                                        <th className={styles.stickyAction}>Action</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {dbData.map((row, index) => (
                                        <tr key={index}>
                                            <td>{row.item_no}</td>
                                            <td>{row.name_part}</td>
                                            <td>{row.spec}</td>
                                            <td>{row.maker}</td>
                                            <td>{row.account}</td>
                                            <td>{row.safety_stock}</td>
                                            <td>{row.on_hand}</td>
                                            <td>{row.unit}</td>
                                            <td>{row.unit_price}</td>
                                            <td>{row.location}</td>
                                            <td>{row.remark}</td>
                                            <td>{row.cl_code}</td>
                                            <td>{row.latest_update_date ? new Date(row.latest_update_date).toLocaleDateString('en-GB') : ''}</td>
                                            <td>{row.latest_update_time}</td>
                                            <td className={styles.stickyAction}>
                                                <div style={{ display: 'flex', gap: '8px' }}>
                                                    <button
                                                        onClick={() => handleEdit(row)}
                                                        className={styles.editButton}
                                                        style={{
                                                            padding: '6px 12px',
                                                            backgroundColor: '#3b82f6',
                                                            color: 'white',
                                                            border: 'none',
                                                            borderRadius: '4px',
                                                            cursor: 'pointer',
                                                            fontSize: '12px'
                                                        }}
                                                    >
                                                        Edit
                                                    </button>
                                                    <button
                                                        onClick={() => handleDelete(row.item_no)}
                                                        className={styles.deleteButton}
                                                        style={{
                                                            padding: '6px 12px',
                                                            backgroundColor: '#ef4444',
                                                            color: 'white',
                                                            border: 'none',
                                                            borderRadius: '4px',
                                                            cursor: 'pointer',
                                                            fontSize: '12px'
                                                        }}
                                                    >
                                                        Delete
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    ) : (
                        <div style={{ padding: '32px', textAlign: 'center', color: '#a1a1aa' }}>
                            No data found in Local Database.
                        </div>
                    )}
                </div>
            )}

            {dbError && (
                <div style={{ padding: '16px', background: 'rgba(239, 68, 68, 0.1)', color: '#ef4444', borderRadius: '8px' }}>
                    {dbError}
                </div>
            )}

            {/* AS400 Results Table */}
            {(apiData.length > 0 || (hasApiSearched && !isLoading && !error)) && (
                <div className={styles.tableContainer}>
                    <h2 className={styles.sectionTitle}>AS400 Data</h2>
                    {apiData.length > 0 ? (
                        <div style={{ overflowX: 'auto' }}>
                            <table className={styles.table}>
                                <thead>
                                    <tr>
                                        <th>Item No.</th>
                                        <th>Name Part</th>
                                        <th>Spec</th>
                                        <th>Maker</th>
                                        <th>Account</th>
                                        <th>Safety Stock</th>
                                        <th>On Hand</th>
                                        <th>Unit</th>
                                        <th>Location</th>
                                        <th>Remark</th>
                                        <th>CL Code</th>
                                        <th>Latest Update Date</th>
                                        <th>Latest Update Time</th>
                                        <th className={styles.stickyAction}>Action</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {apiData.map((row, index) => (
                                        <tr key={index}>
                                            <td>{row.ITEM_NO}</td>
                                            <td>{row.ITEM_NAME}</td>
                                            <td>{row.SPEC}</td>
                                            <td>{row.MAKER}</td>
                                            <td>{row.ACCOUNT}</td>
                                            <td>{row.SAFETY_STOCK}</td>
                                            <td>{row.ON_HAND}</td>
                                            <td>{row.UNIT}</td>
                                            <td>{row.MAIN_LOCATION}</td>
                                            <td>{row.REMARK}</td>
                                            <td>{row.CL_CODE}</td>
                                            <td>{row.LATEST_UPDATE_DATE}</td>
                                            <td>{row.LATEST_UPDATE_TIME}</td>
                                            <td className={styles.stickyAction}>
                                                <button
                                                    onClick={() => handleAddToDatabase(row)}
                                                    className={styles.addButton}
                                                    style={{
                                                        padding: '6px 12px',
                                                        backgroundColor: '#10b981',
                                                        color: 'white',
                                                        border: 'none',
                                                        borderRadius: '4px',
                                                        cursor: 'pointer',
                                                        fontSize: '12px'
                                                    }}
                                                >
                                                    Add in database
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    ) : (
                        <div style={{ padding: '32px', textAlign: 'center', color: '#a1a1aa' }}>
                            No data found in AS400.
                        </div>
                    )}
                </div>
            )}

            {error && (
                <div style={{ padding: '16px', background: 'rgba(239, 68, 68, 0.1)', color: '#ef4444', borderRadius: '8px' }}>
                    {error}
                </div>
            )}

            <Modal
                isOpen={modalConfig.isOpen}
                onClose={closeModal}
                title={modalConfig.title}
                type={modalConfig.type}
                onConfirm={modalConfig.type === 'edit' ? () => document.getElementById('editForm')?.dispatchEvent(new Event('submit', { cancelable: true, bubbles: true })) : modalConfig.onConfirm}
                confirmText={modalConfig.type === 'edit' ? 'Save' : 'OK'}
            >
                {modalConfig.type === 'edit' && editingItem ? (
                    <form id="editForm" onSubmit={handleSaveEdit} style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px', maxHeight: '70vh', overflowY: 'auto', paddingRight: '8px' }}>
                        <div className={styles.formGroup} style={{ gridColumn: 'span 2' }}>
                            <label className={styles.label}>Item No.</label>
                            <input type="text" value={editingItem.item_no} disabled className={styles.input} style={{ backgroundColor: '#374151', cursor: 'not-allowed' }} />
                        </div>
                        <div className={styles.formGroup} style={{ gridColumn: 'span 2' }}>
                            <label className={styles.label}>Name Part</label>
                            <input type="text" value={editingItem.name_part || ''} onChange={e => setEditingItem({ ...editingItem, name_part: e.target.value })} className={styles.input} />
                        </div>
                        <div className={styles.formGroup} style={{ gridColumn: 'span 4' }}>
                            <label className={styles.label}>Spec</label>
                            <input type="text" value={editingItem.spec || ''} onChange={e => setEditingItem({ ...editingItem, spec: e.target.value })} className={styles.input} />
                        </div>
                        <div className={styles.formGroup}>
                            <label className={styles.label}>Maker</label>
                            <input type="text" value={editingItem.maker || ''} onChange={e => setEditingItem({ ...editingItem, maker: e.target.value })} className={styles.input} />
                        </div>
                        <div className={styles.formGroup}>
                            <label className={styles.label}>Account</label>
                            <input type="text" value={editingItem.account || ''} onChange={e => setEditingItem({ ...editingItem, account: e.target.value })} className={styles.input} />
                        </div>
                        <div className={styles.formGroup}>
                            <label className={styles.label}>Unit</label>
                            <input type="text" value={editingItem.unit || ''} onChange={e => setEditingItem({ ...editingItem, unit: e.target.value })} className={styles.input} />
                        </div>
                        <div className={styles.formGroup}>
                            <label className={styles.label}>Unit Price</label>
                            <input type="number" step="0.01" value={editingItem.unit_price || 0} onChange={e => setEditingItem({ ...editingItem, unit_price: e.target.value })} className={styles.input} />
                        </div>
                        <div className={styles.formGroup}>
                            <label className={styles.label}>Safety Stock</label>
                            <input type="number" value={editingItem.safety_stock || 0} onChange={e => setEditingItem({ ...editingItem, safety_stock: e.target.value })} className={styles.input} />
                        </div>
                        <div className={styles.formGroup}>
                            <label className={styles.label}>On Hand</label>
                            <input type="number" value={editingItem.on_hand || 0} onChange={e => setEditingItem({ ...editingItem, on_hand: e.target.value })} className={styles.input} />
                        </div>
                        <div className={styles.formGroup}>
                            <label className={styles.label}>Location</label>
                            <input type="text" value={editingItem.location || ''} onChange={e => setEditingItem({ ...editingItem, location: e.target.value })} className={styles.input} />
                        </div>
                        <div className={styles.formGroup}>
                            <label className={styles.label}>CL Code</label>
                            <input type="text" value={editingItem.cl_code || ''} onChange={e => setEditingItem({ ...editingItem, cl_code: e.target.value })} className={styles.input} />
                        </div>
                        <div className={styles.formGroup} style={{ gridColumn: 'span 4' }}>
                            <label className={styles.label}>Remark</label>
                            <input type="text" value={editingItem.remark || ''} onChange={e => setEditingItem({ ...editingItem, remark: e.target.value })} className={styles.input} />
                        </div>
                    </form>
                ) : (
                    <div style={{ whiteSpace: 'pre-line' }}>
                        {modalConfig.message}
                    </div>
                )}
            </Modal>
        </div>
    );
}
