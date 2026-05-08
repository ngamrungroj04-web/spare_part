import React, { useEffect, useState } from 'react';
import styles from './page.module.css';

interface IssueItem {
    id: string;
    item_no: string;
    part_name: string;
    spec: string;
    maker: string;
    location: string;
    on_hand_qty: number;
    safety_stock_qty: number;
    employee_id: string;
    machine_name: string;
    alarm: string;
    remark: string;
    issue_qty: number;
    issue_date: string;
}

export default function WaitIssueAS400() {
    const [items, setItems] = useState<IssueItem[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const fetchItems = async () => {
            try {
                const response = await fetch('/api/issue-item');
                if (!response.ok) {
                    throw new Error('Failed to fetch data');
                }
                const data = await response.json();
                setItems(data);
            } catch (err: any) {
                setError(err.message || 'An error occurred');
            } finally {
                setLoading(false);
            }
        };

        fetchItems();
    }, []);

    return (
        <div className={styles.container}>
            <header className={styles.header}>
                <h1 className={styles.title}>Wait issure AS400</h1>
            </header>

            {loading ? (
                <div className={styles.loading}>
                    <div className={styles.spin}></div>
                    กำลังโหลดข้อมูล...
                </div>
            ) : error ? (
                <div className={styles.error}>
                    เกิดข้อผิดพลาด: {error}
                </div>
            ) : (
                <div className={styles.tableContainer}>
                    <div style={{ overflowX: 'auto' }}>
                        <table className={styles.table}>
                            <thead>
                                <tr>
                                    <th>Item No.</th>
                                    <th>Part Name</th>
                                    <th>Spec</th>
                                    <th>Maker</th>
                                    <th>Location</th>
                                    <th style={{ textAlign: 'center' }}>On Hand</th>
                                    <th style={{ textAlign: 'center' }}>Safety Stock</th>
                                    <th>Employee ID</th>
                                    <th>Machine Name</th>
                                    <th>Alarm</th>
                                    <th>Remark</th>
                                    <th style={{ textAlign: 'center' }}>Issue Qty</th>
                                    <th style={{ textAlign: 'right' }}>Issue Date</th>
                                    <th className={styles.stickyActionHeader} style={{ textAlign: 'center' }}>Action</th>
                                </tr>
                            </thead>
                            <tbody>
                                {items.length === 0 ? (
                                    <tr>
                                        <td colSpan={14} style={{ textAlign: 'center', color: '#a1a1aa', padding: '32px' }}>
                                            ไม่พบข้อมูล
                                        </td>
                                    </tr>
                                ) : (
                                    items.map((item) => (
                                        <tr key={item.id}>
                                            <td style={{ color: '#60a5fa', fontWeight: 500 }}>{item.item_no}</td>
                                            <td>{item.part_name || '-'}</td>
                                            <td>{item.spec || '-'}</td>
                                            <td>{item.maker || '-'}</td>
                                            <td>{item.location || '-'}</td>
                                            <td style={{ textAlign: 'center' }}>{item.on_hand_qty ?? 0}</td>
                                            <td style={{ textAlign: 'center' }}>{item.safety_stock_qty ?? 0}</td>
                                            <td>{item.employee_id}</td>
                                            <td>{item.machine_name}</td>
                                            <td style={{ color: '#f87171' }}>{item.alarm}</td>
                                            <td>{item.remark || '-'}</td>
                                            <td style={{ textAlign: 'center', fontWeight: 'bold' }}>{item.issue_qty}</td>
                                            <td style={{ textAlign: 'right', color: '#a1a1aa' }}>
                                                {item.issue_date ? new Date(item.issue_date).toLocaleString('th-TH') : '-'}
                                            </td>
                                            <td className={styles.stickyActionCell} style={{ textAlign: 'center' }}>
                                                <button
                                                    className={styles.issueButton}
                                                    onClick={() => alert(`ISSURE AS400 for item ID: ${item.id}`)}
                                                >
                                                    ISSURE AS400
                                                </button>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}
        </div>
    );
}
