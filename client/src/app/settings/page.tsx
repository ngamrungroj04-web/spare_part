'use client';

import React, { useState, useEffect } from 'react';
import { Settings, Save, Link as LinkIcon, Key, CheckCircle, AlertCircle, Eye, EyeOff } from 'lucide-react';
import styles from './page.module.css';

export default function SettingsPage() {
    // For this example, we'll store settings in localStorage for client-side use
    // If you have a backend database for this, you could fetch/save there instead.
    const [apiUrl, setApiUrl] = useState('');
    const [apiToken, setApiToken] = useState('');

    const [showToken, setShowToken] = useState(false);
    const [isSaving, setIsSaving] = useState(false);
    const [successMsg, setSuccessMsg] = useState('');
    const [errorMsg, setErrorMsg] = useState('');

    useEffect(() => {
        // Fetch existing settings from server CSV on mount
        const fetchSettings = async () => {
            try {
                const res = await fetch('/api/settings/load-csv');
                if (res.ok) {
                    const data = await res.json();
                    if (data.apiUrl) setApiUrl(data.apiUrl);
                    if (data.apiToken) setApiToken(data.apiToken);
                }
            } catch (err) {
                console.error("Failed to load settings from server", err);
            }
        };

        fetchSettings();
    }, []);

    const handleSave = async (e: React.FormEvent) => {
        e.preventDefault();
        setErrorMsg('');
        setSuccessMsg('');
        setIsSaving(true);

        try {
            // Flexible URL validation removed or relaxed so user can input anything they need for testing (like '1234')

            // Save to localStorage
            localStorage.setItem('app_api_url', apiUrl);
            localStorage.setItem('app_api_token', apiToken);

            // Save to backend CSV
            const response = await fetch('/api/settings/save-csv', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ apiUrl, apiToken }),
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.error || 'Failed to write to CSV on server');
            }

            setSuccessMsg('Settings saved locally and to CSV successfully!');

            // Clear success message after 3 seconds
            setTimeout(() => {
                setSuccessMsg('');
            }, 3000);
        } catch (error: any) {
            setErrorMsg(error.message || 'Failed to save settings.');
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <div className={styles.container}>
            <header className={styles.header}>
                <h1 className={styles.title}>System Settings API</h1>
            </header>

            {successMsg && (
                <div className={styles.successMessage}>
                    <CheckCircle size={24} />
                    <span>{successMsg}</span>
                </div>
            )}

            {errorMsg && (
                <div className={styles.errorMessage}>
                    <AlertCircle size={24} />
                    <span>{errorMsg}</span>
                </div>
            )}

            <form onSubmit={handleSave} className={styles.settingsSection}>
                <div className={styles.formGroup}>
                    <label htmlFor="apiUrl" className={styles.label}>External API URL</label>
                    <div className={styles.inputWrapper}>
                        <LinkIcon size={20} className={styles.inputIcon} />
                        <input
                            id="apiUrl"
                            type="text"
                            value={apiUrl}
                            onChange={(e) => setApiUrl(e.target.value)}
                            placeholder="https://api.example.com/v1"
                            className={styles.input}
                        />
                    </div>
                    <span className={styles.description}>The base URL used for fetching external AS400 data or other integrations.</span>
                </div>

                <div className={styles.formGroup}>
                    <label htmlFor="apiToken" className={styles.label}>API Integration Token / API Key</label>
                    <div className={styles.inputWrapper}>
                        <Key size={20} className={styles.inputIcon} />
                        <input
                            id="apiToken"
                            type={showToken ? "text" : "password"}
                            value={apiToken}
                            onChange={(e) => setApiToken(e.target.value)}
                            placeholder="Enter your secret token..."
                            className={styles.input}
                            style={{ paddingRight: '40px' }}
                        />
                        <button
                            type="button"
                            onClick={() => setShowToken(!showToken)}
                            className={styles.eyeButton}
                            style={{ position: 'absolute', right: '12px', background: 'none', border: 'none', color: '#a1a1aa', cursor: 'pointer', display: 'flex', alignItems: 'center' }}
                        >
                            {showToken ? <EyeOff size={18} /> : <Eye size={18} />}
                        </button>
                    </div>
                    <span className={styles.description}>Used to authenticate outgoing requests to external services.</span>
                </div>

                <div className={styles.actionFooter}>
                    <button type="submit" className={styles.primaryButton} disabled={isSaving}>
                        <Save size={20} />
                        {isSaving ? 'Saving...' : 'Save Settings'}
                    </button>
                </div>
            </form>
        </div>
    );
}
