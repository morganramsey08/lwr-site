"use client";
import React from 'react';
import { Clock, Users, Leaf, Heart, Flower2 } from 'lucide-react';
import styles from './EventCard.module.scss';
import Link from 'next/link';
import { getRepeatLabel } from '@/utils/recurrence';

export default function EventCard({ event }: { event: any }) {
  const { title, eventDetails } = event;

  // Simple logic to vary icons based on event title
  const getIcon = (title: string) => {
    const lowerTitle = title.toLowerCase();
    if (lowerTitle.includes('meditation')) return <Leaf size={24} color="white" fill="white" />;
    if (lowerTitle.includes('healing')) return <Heart size={24} color="white" fill="white" />;
    return <Flower2 size={24} color="white" fill="white" />;
  };

  const formatDisplayDate = (dateString: string) => {
    if (!dateString) return "Date Pending";
    
    // 1. Split string to get just YYYY-MM-DD
    const [datePart] = dateString.split('T'); 
    const [year, month, day] = datePart.split('-');

    // 2. Create the date using UTC to ensure it never shifts
    const date = new Date(Date.UTC(parseInt(year), parseInt(month) - 1, parseInt(day)));

    return date.toLocaleDateString('en-US', {
      timeZone: 'UTC',
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  // "Weekly", "Monthly · 2nd Sat", or null for one-off events
  const repeatLabel = getRepeatLabel(eventDetails);

  return (
    <Link href={`/offerings/${event.slug}`} className={styles.cardLink}>
      <div className={styles.card}>
        <div className={styles.iconCircle}>
          {getIcon(title)}
        </div>

        <div className={styles.content}>
          <div className={styles.cardHeader}>
            <div className={styles.titleWrapper}>
              <h4>{title}</h4>
              {repeatLabel && (
                <span className={styles.repeatBadge}>{repeatLabel}</span>
              )}
            </div>
            <span className={styles.date}>
              {formatDisplayDate(event.displayDate || eventDetails?.eventDate)}
            </span>
          </div>

          {eventDetails?.shortDescription && (
            <p 
              className={styles.description}
              dangerouslySetInnerHTML={{ __html: eventDetails.shortDescription }}
            />
          )}

          <div className={styles.metaRow}>
            <div className={styles.metaItem}>
              <Clock size={16} />
              <span>
                {eventDetails?.startTime || "Time Pending"}
              </span>
            </div>
            {eventDetails?.capacityText && (
              <div className={styles.metaItem}>
                <Users size={16} />
                <span>{eventDetails.capacityText}</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </Link>
  );
}