'use client';

import React, { useState } from 'react';
import { Search, PackageSearch, Loader2 } from 'lucide-react';
import styles from './page.module.css';

export default function CheckStockPage() {
    const [itemNo, setItemNo] = useState('');
    const [spec, setSpec] = useState('');
    const [dbData, setDbData] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');

    const [selectedItem, setSelectedItem] = useState<any>(null);
    const [isModalOpen, setIsModalOpen] = useState(false);

    // Modal Form State
    const [employeeId, setEmployeeId] = useState('');
    const [machineName, setMachineName] = useState('');
    const [alarm, setAlarm] = useState('');
    const [remark, setRemark] = useState('');
    const [issueQty, setIssueQty] = useState(1);

    const handleSearch = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!itemNo.trim() && !spec.trim()) return;

        setIsLoading(true);
        setError('');
        setDbData([]);

        try {
            const params = new URLSearchParams();
            if (itemNo.trim()) params.append('itemNo', itemNo.trim());
            if (spec.trim()) params.append('spec', spec.trim());

            const response = await fetch(`/api/local-stock?${params.toString()}`);
            if (!response.ok) {
                throw new Error('Failed to fetch data');
            }
            const data = await response.json();
            setDbData(Array.isArray(data) ? data : []);

        } catch (err) {
            console.error(err);
            setError('Failed to fetch data from local database');
        } finally {
            setIsLoading(false);
        }
    };

    const handleClear = () => {
        setItemNo('');
        setSpec('');
        setDbData([]);
        setError('');
    };

    const openIssueModal = (item: any) => {
        setSelectedItem(item);
        setEmployeeId('');
        setMachineName('');
        setAlarm('');
        setRemark('');
        setIssueQty(1);
        setIsModalOpen(true);
    };

    const closeIssueModal = () => {
        setIsModalOpen(false);
        setSelectedItem(null);
    };

    const handleConfirmIssue = async () => {
        if (!employeeId || !machineName || !alarm) {
            alert('Please fill in all required fields (Employee ID, Machine Name, Alarm)');
            return;
        }

        if (issueQty <= 0) {
            alert('Issue Quantity must be greater than 0');
            return;
        }

        try {
            const response = await fetch('/api/issue-item', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    item: selectedItem,
                    employeeId,
                    machineName,
                    alarm,
                    remark,
                    issueQty
                }),
            });

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.error || 'Failed to issue item');
            }

            alert('Item issued successfully!');
            closeIssueModal();
            handleSearch({ preventDefault: () => { } } as React.FormEvent); // Refresh data

        } catch (error) {
            console.error('Error issuing item:', error);
            alert('Failed to issue item. Please try again.');
        }
    };

    return (
        <div className={styles.container}>
            <header className={styles.header}>
                <h1 className={styles.title}>Check Stock & Issue</h1>
                <p className={styles.subtitle}>Search for items in Local Database to check availability and location</p>
            </header>

            <form onSubmit={handleSearch} className={styles.searchSection}>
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
                <div className={styles.inputGroup}>
                    <label htmlFor="spec" className={styles.label}>Spec</label>
                    <div className={styles.inputWrapper}>
                        <Search size={20} className={styles.searchIcon} />
                        <input
                            id="spec"
                            type="text"
                            value={spec}
                            onChange={(e) => setSpec(e.target.value)}
                            placeholder="Enter Spec"
                            className={styles.input}
                        />
                    </div>
                </div>
                <button type="submit" className={styles.searchButton} disabled={isLoading}>
                    {isLoading ? <Loader2 size={20} className={styles.spin} /> : <PackageSearch size={20} />}
                    {isLoading ? 'Searching...' : 'Search'}
                </button>
                <button
                    type="button"
                    onClick={handleClear}
                    className={styles.searchButton}
                    style={{ backgroundColor: '#ef4444', marginLeft: '8px' }}
                    disabled={isLoading}
                >
                    Clear
                </button>
            </form>

            {/* Local Stock Results Table */}
            <div className={styles.tableContainer}>
                <h2 className={styles.sectionTitle}>Local Stock Data</h2>
                <div style={{ overflowX: 'auto' }}>
                    <table className={styles.table}>
                        <thead>
                            <tr>
                                <th>Item No.</th>
                                <th>Name Part</th>
                                <th>Spec</th>
                                <th>Maker</th>
                                <th>Location</th>
                                <th>Safety Stock</th>
                                <th>On Hand</th>
                                <th>Status</th>
                                <th>Last Updated</th>
                                <th>Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            {dbData.length > 0 ? (
                                dbData.map((row, index) => {
                                    const onHand = Number(row.on_hand) || 0;
                                    const safetyStock = Number(row.safety_stock) || 0;
                                    let statusClass = styles.statusInStock;
                                    let statusText = 'In Stock';

                                    if (onHand <= 0) {
                                        statusClass = styles.statusOutOfStock;
                                        statusText = 'Out of Stock';
                                    } else if (onHand < safetyStock) {
                                        statusClass = styles.statusLowStock;
                                        statusText = 'Low Stock';
                                    }

                                    return (
                                        <tr key={index}>
                                            <td>{row.item_no}</td>
                                            <td>{row.name_part}</td>
                                            <td>{row.spec}</td>
                                            <td>{row.maker}</td>
                                            <td>{row.location}</td>
                                            <td>{safetyStock}</td>
                                            <td>{onHand}</td>
                                            <td><span className={`${styles.statusBadge} ${statusClass}`}>{statusText}</span></td>
                                            <td>
                                                {row.latest_update_date ? new Date(row.latest_update_date).toLocaleDateString('en-GB') : ''}
                                                {' '}
                                                {row.latest_update_time}
                                            </td>
                                            <td>
                                                <button
                                                    className={styles.issueButton}
                                                    onClick={() => openIssueModal(row)}
                                                >
                                                    Issue
                                                </button>
                                            </td>
                                        </tr>
                                    );
                                })
                            ) : (
                                <tr key="no-data">
                                    <td colSpan={9} style={{ textAlign: 'center', color: '#a1a1aa', padding: '32px' }}>
                                        {isLoading ? 'Searching...' : 'No data found. Please search for an item.'}
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {error && (
                <div style={{ padding: '16px', background: 'rgba(239, 68, 68, 0.1)', color: '#ef4444', borderRadius: '8px' }}>
                    {error}
                </div>
            )}

            {/* Issue Modal */}
            {isModalOpen && selectedItem && (
                <div className={styles.modalOverlay} onClick={closeIssueModal}>
                    <div className={styles.modalContent} onClick={e => e.stopPropagation()}>
                        <div className={styles.modalHeader}>
                            <h3 className={styles.modalTitle}>Issue Item</h3>
                            <button onClick={closeIssueModal} style={{ background: 'none', border: 'none', color: '#a1a1aa', cursor: 'pointer' }}>
                                X
                            </button>
                        </div>
                        <div className={styles.modalBody}>
                            <div className={styles.infoGrid}>
                                <div className={styles.infoItem}>
                                    <span className={styles.infoLabel}>Item No.</span>
                                    <span className={styles.infoValue}>{selectedItem.item_no}</span>
                                </div>
                                <div className={styles.infoItem}>
                                    <span className={styles.infoLabel}>Name Part</span>
                                    <span className={styles.infoValue}>{selectedItem.name_part}</span>
                                </div>
                                <div className={styles.infoItem}>
                                    <span className={styles.infoLabel}>Spec</span>
                                    <span className={styles.infoValue}>{selectedItem.spec}</span>
                                </div>
                                <div className={styles.infoItem}>
                                    <span className={styles.infoLabel}>Maker</span>
                                    <span className={styles.infoValue}>{selectedItem.maker}</span>
                                </div>
                                <div className={styles.infoItem}>
                                    <span className={styles.infoLabel}>Location</span>
                                    <span className={styles.infoValue}>{selectedItem.location}</span>
                                </div>
                                <div className={styles.infoItem}>
                                    <span className={styles.infoLabel}>On Hand</span>
                                    <span className={styles.infoValue}>{selectedItem.on_hand}</span>
                                </div>
                            </div>

                            <div className={styles.formDivider} />

                            <div className={styles.formGroup}>
                                <div className={styles.inputField}>
                                    <label className={styles.inputLabel}>Employee ID <span style={{ color: '#ef4444' }}>*</span></label>
                                    <input
                                        type="text"
                                        className={styles.modalInput}
                                        value={employeeId}
                                        onChange={(e) => setEmployeeId(e.target.value.toUpperCase())}
                                        placeholder="Enter Employee ID"
                                    />
                                </div>
                                <div className={styles.inputField}>
                                    <label className={styles.inputLabel}>Machine Name <span style={{ color: '#ef4444' }}>*</span></label>
                                    <input
                                        type="text"
                                        className={styles.modalInput}
                                        value={machineName}
                                        onChange={(e) => setMachineName(e.target.value.toUpperCase())}
                                        placeholder="Enter Machine Name"
                                    />
                                </div>
                                <div className={styles.inputField}>
                                    <label className={styles.inputLabel}>Alarm <span style={{ color: '#ef4444' }}>*</span></label>
                                    <input
                                        type="text"
                                        className={styles.modalInput}
                                        value={alarm}
                                        onChange={(e) => setAlarm(e.target.value.toUpperCase())}
                                        placeholder="Enter Alarm"
                                    />
                                </div>
                                <div className={styles.inputField}>
                                    <label className={styles.inputLabel}>Issue Quantity <span style={{ color: '#ef4444' }}>*</span></label>
                                    <input
                                        type="number"
                                        min="1"
                                        className={styles.modalInput}
                                        value={issueQty}
                                        onChange={(e) => setIssueQty(parseInt(e.target.value) || 0)}
                                        placeholder="Enter Quantity"
                                    />
                                </div>
                                <div className={styles.inputField}>
                                    <label className={styles.inputLabel}>Remark</label>
                                    <input
                                        type="text"
                                        className={styles.modalInput}
                                        value={remark}
                                        onChange={(e) => setRemark(e.target.value.toUpperCase())}
                                        placeholder="Enter Remark (Optional)"
                                    />
                                </div>
                            </div>
                        </div>
                        <div className={styles.modalFooter}>
                            <button className={styles.cancelButton} onClick={closeIssueModal}>
                                Cancel
                            </button>
                            <button className={styles.confirmButton} onClick={handleConfirmIssue}>
                                Confirm Issue
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
