import React from 'react';
import styles from './Modal.module.css';

interface ModalProps {
    isOpen: boolean;
    onClose: () => void;
    title: string;
    children: React.ReactNode;
    type?: 'info' | 'confirm' | 'delete' | 'edit';
    onConfirm?: () => void;
    confirmText?: string;
    cancelText?: string;
}

export default function Modal({
    isOpen,
    onClose,
    title,
    children,
    type = 'info',
    onConfirm,
    confirmText = 'OK',
    cancelText = 'Cancel'
}: ModalProps) {
    if (!isOpen) return null;

    const handleBackdropClick = (e: React.MouseEvent) => {
        if (e.target === e.currentTarget) {
            onClose();
        }
    };

    return (
        <div className={styles.overlay} onClick={handleBackdropClick}>
            <div className={`${styles.modal} ${type === 'edit' ? styles.modalLarge : ''}`}>
                <div className={styles.header}>
                    <h3 className={styles.title}>{title}</h3>
                </div>
                <div className={styles.content}>
                    {children}
                </div>
                <div className={styles.actions}>
                    {type !== 'info' && (
                        <button className={`${styles.button} ${styles.cancelButton}`} onClick={onClose}>
                            {cancelText}
                        </button>
                    )}
                    <button
                        className={`${styles.button} ${type === 'delete' ? styles.deleteButton : styles.confirmButton}`}
                        onClick={() => {
                            if (onConfirm) onConfirm();
                            else onClose();
                        }}
                    >
                        {confirmText}
                    </button>
                </div>
            </div>
        </div>
    );
}
