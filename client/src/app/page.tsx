import React from 'react';
import {
  Package,
  AlertTriangle,
  TrendingUp,
  Clock,
  ArrowUpRight,
  ArrowDownRight,
  CheckCircle2
} from 'lucide-react';
import styles from './page.module.css';

const STATS = [
  {
    title: 'Total Stock',
    value: '12,450',
    trend: '+12%',
    isUp: true,
    icon: Package,
    color: 'linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)'
  },
  {
    title: 'Low Stock Items',
    value: '23',
    trend: '-5%',
    isUp: false,
    icon: AlertTriangle,
    color: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)'
  },
  {
    title: 'Total Value',
    value: '$45.2k',
    trend: '+8.2%',
    isUp: true,
    icon: TrendingUp,
    color: 'linear-gradient(135deg, #10b981 0%, #059669 100%)'
  },
  {
    title: 'Pending Orders',
    value: '12',
    trend: '+2',
    isUp: true,
    icon: Clock,
    color: 'linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%)'
  }
];

const RECENT_ACTIVITY = [
  {
    id: 1,
    text: 'Restocked "Ball Bearing X200"',
    time: '2 hours ago',
    icon: CheckCircle2,
  },
  {
    id: 2,
    text: 'Low stock alert for "Hydraulic Pump V2"',
    time: '4 hours ago',
    icon: AlertTriangle,
  },
  {
    id: 3,
    text: 'New order #1234 received',
    time: '5 hours ago',
    icon: Package,
  },
];

export default function Home() {
  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <div>
          <h1 className={styles.title}>Dashboard</h1>
          <p className={styles.subtitle}>Overview of your inventory status</p>
        </div>
      </header>

      {/* Stats Grid */}
      <div className={styles.grid}>
        {STATS.map((stat, index) => (
          <div key={index} className={styles.card}>
            <div className={styles.cardHeader}>
              <div
                className={styles.iconWrapper}
                style={{ background: stat.color }}
              >
                <stat.icon size={20} />
              </div>
              <div className={styles.cardTrend}>
                <span className={stat.isUp ? styles.trendUp : styles.trendDown}>
                  {stat.trend}
                </span>
                {stat.isUp ? <ArrowUpRight size={14} className={styles.trendUp} /> : <ArrowDownRight size={14} className={styles.trendDown} />}
              </div>
            </div>
            <div>
              <span className={styles.cardTitle}>{stat.title}</span>
              <div className={styles.cardValue}>{stat.value}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Recent Activity */}
      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>Recent Activity</h2>
        <div className={styles.activityList}>
          {RECENT_ACTIVITY.map((activity) => (
            <div key={activity.id} className={styles.activityItem}>
              <div className={styles.activityIcon}>
                <activity.icon size={16} />
              </div>
              <div className={styles.activityContent}>
                <p className={styles.activityText}>{activity.text}</p>
                <p className={styles.activityTime}>{activity.time}</p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
