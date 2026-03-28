import { usePage } from '@inertiajs/react';
import { useEffect, useState } from 'react';

export default function Flash() {
    const { flash } = usePage().props;
    const [visible, setVisible] = useState(false);
    const [message, setMessage] = useState('');
    const [type, setType] = useState('success');

    useEffect(() => {
        if (flash?.success) {
            setMessage(flash.success);
            setType('success');
            setVisible(true);
        } else if (flash?.error) {
            setMessage(flash.error);
            setType('danger');
            setVisible(true);
        }

        const timer = setTimeout(() => setVisible(false), 4000);
        return () => clearTimeout(timer);
    }, [flash]);

    if (!visible || !message) return null;

    return (
        <div
            style={{
                position: 'fixed',
                top: '80px',
                right: '20px',
                zIndex: 9999,
                minWidth: '300px',
                maxWidth: '400px',
            }}
        >
            <div className={`alert alert-${type} alert-dismissible shadow d-flex align-items-center gap-2 mb-0`}>
                <span style={{fontSize:'18px'}}>
                    {type === 'success' ? '✅' : '❌'}
                </span>
                <div className="flex-grow-1">{message}</div>
                <button
                    type="button"
                    className="btn-close"
                    onClick={() => setVisible(false)}
                />
            </div>
        </div>
    );
}