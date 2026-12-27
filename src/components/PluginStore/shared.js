import React from 'react';
import clsx from 'clsx';
import styles from './styles.module.css';

export const TEMPLATE_URL = 'https://github.com/madeofpendletonwool/pinepods-plugin-template';
export const REPORT_URL = 'https://github.com/madeofpendletonwool/PinePods/security/advisories/new';

export function Icon({ name, weight = 'fill', className }) {
  const family = weight === 'regular' ? 'ph' : `ph-${weight}`;
  return <i className={clsx(family, name, className)} aria-hidden="true" />;
}

export function Badge({ official }) {
  return official ? (
    <span className={clsx(styles.badge, styles.badgeOfficial)}>
      <Icon name="ph-seal-check" /> Official
    </span>
  ) : (
    <span className={clsx(styles.badge, styles.badgeCommunity)}>
      <Icon name="ph-users-three" /> Community
    </span>
  );
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export function formatDate(date) {
  const [year, month, day] = date.split('-').map(Number);
  return `${MONTHS[month - 1]} ${day}, ${year}`;
}
