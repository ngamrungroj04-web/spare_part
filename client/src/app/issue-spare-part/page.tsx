'use client';

import React, { useState } from 'react';
import { Search, Database, Package, Save, AlertCircle, CheckCircle } from 'lucide-react';
import styles from './page.module.css';

export default function IssueSparePartPage() {
    const [itemNo, setItemNo] = useState('');
    const [searchedItem, setSearchedItem] = useState<any>(null);
    const [isSearching, setIsSearching] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const [error, setError] = useState('');
    const [successMsg, setSuccessMsg] = useState('');

    // Form fields
    const [employeeId, setEmployeeId] = useState('');
    const [machineName, setMachineName] = useState('');
    const [alarm, setAlarm] = useState('');
    const [remark, setRemark] = useState('');
    const [issueQty, setIssueQty] = useState<number | ''>('');

    const handleSearchDatabase = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setSuccessMsg('');

        if (!itemNo.trim()) {
            setError('Please enter an Item Number.');
            return;
        }

        setIsSearching(true);
        setSearchedItem(null);

        try {
            const response = await fetch(`/api/local-stock?itemNo=${encodeURIComponent(itemNo)}`);
            if (!response.ok) {
                throw new Error('Failed to fetch data');
            }
            const data = await response.json();

            if (Array.isArray(data) && data.length > 0) {
                // Find exact match or just take the first one
                const match = data.find((d: any) => d.item_no.toUpperCase() === itemNo.trim().toUpperCase()) || data[0];
                setSearchedItem(match);
                setIssueQty(1); // Default issue quantity
            } else {
                setError('Item not found in Local Database.');
            }
        } catch (err) {
            console.error(err);
            setError('Error connecting to Database.');
        } finally {
            setIsSearching(false);
        }
    };

    const handleIssueSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setSuccessMsg('');

        if (!searchedItem) {
            setError('Please search and select an item first.');
            return;
        }

        if (!employeeId || !machineName || !alarm || !issueQty) {
            setError('Please fill in all required fields (Employee ID, Machine Name, Alarm, Issue Qty).');
            return;
        }

        if (Number(issueQty) <= 0) {
            setError('Issue Quantity must be greater than 0.');
            return;
        }

        if (Number(issueQty) > Number(searchedItem.on_hand)) {
            setError('Not enough stock on hand.');
            return;
        }

        setIsSubmitting(true);

        try {
            const payload = {
                item: {
                    item_no: searchedItem.item_no,
                    name_part: searchedItem.name_part,
                    spec: searchedItem.spec,
                    maker: searchedItem.maker,
                    location: searchedItem.location,
                    on_hand: searchedItem.on_hand,
                    safety_stock: searchedItem.safety_stock,
                    // Optional based on available columns
                    safety_stock_date: searchedItem.safety_stock_date,
                    safety_stock_time: searchedItem.safety_stock_time
                },
                employeeId,
                machineName,
                alarm,
                remark,
                issueQty: Number(issueQty)
            };

            const response = await fetch('/api/issue-item', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(payload),
            });

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.error || 'Failed to issue item.');
            }

            setSuccessMsg('Item issued successfully!');

            // Deduct locally for UI update without refetch
            setSearchedItem({
                ...searchedItem,
                on_hand: Number(searchedItem.on_hand) - Number(issueQty)
            });

            // Reset form fields
            setEmployeeId('');
            setMachineName('');
            setAlarm('');
            setRemark('');
            setIssueQty(1);

        } catch (err: any) {
            console.error(err);
            setError(err.message || 'Error communicating with the server.');
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className={styles.container}>
            <header className={styles.header}>
                <h1 className={styles.title}>Issue Spare Part</h1>
                <p className={styles.subtitle}>Search and deduct spare parts from stock inventory</p>
            </header>

            <form onSubmit={handleSearchDatabase} className={styles.searchSection}>
                <div className={styles.inputGroup}>
                    <label htmlFor="itemNo" className={styles.label}>Search ITEM No.</label>
                    <div className={styles.inputWrapper}>
                        <Search size={20} className={styles.searchIcon} />
                        <input
                            id="itemNo"
                            type="text"
                            value={itemNo}
                            onChange={(e) => setItemNo(e.target.value)}
                            placeholder="Enter Item Number e.g. BR-001"
                            className={styles.input}
                        />
                    </div>
                </div>
                <div className={styles.buttonGroup}>
                    <button type="submit" className={styles.primaryButton} disabled={isSearching}>
                        <Database size={20} />
                        {isSearching ? 'Searching...' : 'Search Database'}
                    </button>
                    <button
                        type="button"
                        className={`${styles.primaryButton} ${styles.secondaryButton}`}
                        onClick={() => {
                            setItemNo('');
                            setSearchedItem(null);
                            setError('');
                            setSuccessMsg('');
                        }}
                    >
                        Clear
                    </button>
                </div>
            </form>

            {error && (
                <div className={styles.errorMessage}>
                    <AlertCircle size={24} />
                    <span>{error}</span>
                </div>
            )}

            {successMsg && (
                <div className={styles.successMessage}>
                    <CheckCircle size={24} />
                    <span>{successMsg}</span>
                </div>
            )}

            {searchedItem && (
                <>
                    <div className={styles.itemCard}>
                        <div className={styles.infoGroup}>
                            <span className={styles.infoLabel}>Item No.</span>
                            <span className={styles.infoValue}>{searchedItem.item_no}</span>
                        </div>
                        <div className={styles.infoGroup}>
                            <span className={styles.infoLabel}>Name Part</span>
                            <span className={styles.infoValue}>{searchedItem.name_part || '-'}</span>
                        </div>
                        <div className={styles.infoGroup}>
                            <span className={styles.infoLabel}>Specification</span>
                            <span className={styles.infoValue}>{searchedItem.spec || '-'}</span>
                        </div>
                        <div className={styles.infoGroup}>
                            <span className={styles.infoLabel}>Maker</span>
                            <span className={styles.infoValue}>{searchedItem.maker || '-'}</span>
                        </div>
                        <div className={styles.infoGroup}>
                            <span className={styles.infoLabel}>Location</span>
                            <span className={styles.infoValue}>{searchedItem.location || '-'}</span>
                        </div>
                        <div className={styles.infoGroup}>
                            <span className={styles.infoLabel}>On Hand</span>
                            <span className={Number(searchedItem.on_hand) > Number(searchedItem.safety_stock) ? styles.statusStock : styles.statusLowStock}>
                                {searchedItem.on_hand || 0}
                            </span>
                        </div>
                        <div className={styles.infoGroup}>
                            <span className={styles.infoLabel}>Safety Stock</span>
                            <span className={styles.infoValue}>{searchedItem.safety_stock || 0}</span>
                        </div>
                    </div>

                    <form onSubmit={handleIssueSubmit} className={styles.issueSection}>
                        <h2 className={styles.sectionTitle}>
                            <Package size={24} style={{ display: 'inline', marginRight: '8px', verticalAlign: 'middle' }} />
                            Issue Details
                        </h2>

                        <div className={styles.formGrid}>
                            <div className={styles.inputGroup}>
                                <label htmlFor="employeeId" className={styles.label}>Employee ID *</label>
                                <input
                                    id="employeeId"
                                    type="text"
                                    required
                                    value={employeeId}
                                    onChange={(e) => setEmployeeId(e.target.value)}
                                    placeholder="Enter Employee ID"
                                    className={styles.formInput}
                                />
                            </div>

                            <div className={styles.inputGroup}>
                                <label htmlFor="machineName" className={styles.label}>Machine Name / No. *</label>
                                <input
                                    id="machineName"
                                    type="text"
                                    required
                                    value={machineName}
                                    onChange={(e) => setMachineName(e.target.value)}
                                    placeholder="e.g. MC-01"
                                    className={styles.formInput}
                                />
                            </div>

                            <div className={styles.inputGroup}>
                                <label htmlFor="alarm" className={styles.label}>Alarm / Error Code *</label>
                                <input
                                    id="alarm"
                                    type="text"
                                    required
                                    value={alarm}
                                    onChange={(e) => setAlarm(e.target.value)}
                                    placeholder="e.g. AL-001"
                                    className={styles.formInput}
                                />
                            </div>

                            <div className={styles.inputGroup}>
                                <label htmlFor="issueQty" className={styles.label}>Issue Quantity *</label>
                                <input
                                    id="issueQty"
                                    type="number"
                                    required
                                    min="1"
                                    max={searchedItem.on_hand}
                                    value={issueQty}
                                    onChange={(e) => setIssueQty(e.target.value ? Number(e.target.value) : '')}
                                    className={styles.formInput}
                                />
                            </div>

                            <div className={`${styles.inputGroup} ${styles.fullWidth}`}>
                                <label htmlFor="remark" className={styles.label}>Remark (Optional)</label>
                                <textarea
                                    id="remark"
                                    value={remark}
                                    onChange={(e) => setRemark(e.target.value)}
                                    placeholder="Add any additional notes here..."
                                    className={styles.formTextarea}
                                />
                            </div>
                        </div>

                        <div className={styles.actionFooter}>
                            <button type="submit" className={styles.primaryButton} disabled={isSubmitting || Number(searchedItem.on_hand) <= 0}>
                                <Save size={20} />
                                {isSubmitting ? 'Processing...' : 'Confirm Issue Item'}
                            </button>
                        </div>
                    </form>
                </>
            )}
        </div>
    );
}
