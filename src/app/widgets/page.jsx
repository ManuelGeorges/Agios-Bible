'use client';

import React, { useEffect } from 'react';
import styles from './widgets.module.css';
import { useLanguage } from '../context/LanguageContext';
import adventData from '../data/decemberAdvent.json';
import {
    BookOpen,
    Trophy,
    BookMarked,
    Award,
    Sparkles,
    Heart,
    Timer,
    Star,
    Plus,
    Smartphone,
    Info
} from 'lucide-react';
import { Capacitor } from '@capacitor/core';
import { toast } from 'react-hot-toast';

export default function WidgetsPage() {
    const { strings, dir } = useLanguage();
    const platform = Capacitor.getPlatform();
    const isAndroid = platform === 'android';
    const isIOS = platform === 'ios';

    useEffect(() => {
        if (!isAndroid && !isIOS) return;
        if (!window.AgiosScannerNative?.updateNativityData) {
            console.error('Native Nativity widget content sync is unavailable.');
            toast.error(strings.widgets.native_bridge_not_found);
            return;
        }

        try {
            window.AgiosScannerNative.updateNativityData(JSON.stringify(adventData));
        } catch (error) {
            console.error('Failed to sync Nativity widget content:', error);
            toast.error(strings.widgets.native_bridge_not_found);
        }
    }, [isAndroid, isIOS, strings.widgets.native_bridge_not_found]);

    const widgetItems = [
        {
            id: 'verse',
            title: strings.widgets.items.verse.title,
            desc: strings.widgets.items.verse.desc,
            icon: <BookOpen size={28} />,
            color: '#6366f1'
        },
        {
            id: 'question',
            title: strings.widgets.items.question.title,
            desc: strings.widgets.items.question.desc,
            icon: <Trophy size={28} />,
            color: '#f59e0b'
        },
        {
            id: 'studyPlan',
            title: strings.widgets.items.studyPlan.title,
            desc: strings.widgets.items.studyPlan.desc,
            icon: <BookMarked size={28} />,
            color: '#ec4899'
        },
        {
            id: 'points',
            title: strings.widgets.items.points.title,
            desc: strings.widgets.items.points.desc,
            icon: <Award size={28} />,
            color: '#10b981'
        },
        {
            id: 'nativityReflection',
            title: strings.widgets.items.nativityReflection.title,
            desc: strings.widgets.items.nativityReflection.desc,
            icon: <Sparkles size={28} />,
            color: '#d97706'
        },
        {
            id: 'nativityPrayer',
            title: strings.widgets.items.nativityPrayer.title,
            desc: strings.widgets.items.nativityPrayer.desc,
            icon: <Heart size={28} />,
            color: '#db2777'
        },
        {
            id: 'nativityCountdown',
            title: strings.widgets.items.nativityCountdown.title,
            desc: strings.widgets.items.nativityCountdown.desc,
            icon: <Timer size={28} />,
            color: '#2563eb'
        },
        {
            id: 'christmasBadges',
            title: strings.widgets.items.christmasBadges.title,
            desc: strings.widgets.items.christmasBadges.desc,
            icon: <Star size={28} />,
            color: '#7c3aed'
        }
    ];

    const handleAddWidget = (id) => {
        if (!isAndroid) {
            toast.error(strings.widgets.android_only);
            return;
        }

        if (window.AgiosScannerNative?.pinWidget) {
            window.AgiosScannerNative.pinWidget(id);
            toast.success(strings.widgets.success_toast);
        } else {
            toast.error(strings.widgets.native_bridge_not_found);
        }
    };

    return (
        <div className={`${styles.container} ${dir === 'rtl' ? styles.rtl : styles.ltr}`} dir={dir}>
            <header className={styles.header}>
                <h1 className={styles.title}>{strings.widgets.title}</h1>
                <p className={styles.subtitle}>{strings.widgets.subtitle}</p>
            </header>

            <div className={styles.grid}>
                {widgetItems.map((item) => (
                    <div key={item.id} className={styles.card}>
                        <div className={styles.iconWrapper} style={{ backgroundColor: `${item.color}15`, color: item.color }}>
                            {item.icon}
                        </div>
                        <h2 className={styles.cardTitle}>{item.title}</h2>
                        <p className={styles.cardDesc}>{item.desc}</p>

                        {isAndroid ? (
                            <button
                                onClick={() => handleAddWidget(item.id)}
                                className={styles.addButton}
                                style={{ backgroundColor: item.color }}
                            >
                                <Plus size={18} />
                                <span>{strings.widgets.add_to_home}</span>
                            </button>
                        ) : (
                            <div className={styles.platformBadge}>
                                <Smartphone size={14} />
                                <span>
                                    {isIOS ? strings.widgets.ios_add_label : strings.widgets.native_app_only_label}
                                </span>
                            </div>
                        )}
                    </div>
                ))}
            </div>

            {!isAndroid && (
                <div className={styles.iosNote}>
                    <Info className={styles.iosNoteIcon} size={24} />
                    <p className={styles.iosNoteText}>
                        {isIOS ? strings.widgets.how_to_ios : strings.widgets.native_app_only_note}
                    </p>
                </div>
            )}
        </div>
    );
}
