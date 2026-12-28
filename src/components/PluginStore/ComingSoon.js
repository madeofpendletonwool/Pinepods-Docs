import React from 'react';
import clsx from 'clsx';
import { usePluginData } from '@docusaurus/useGlobalData';
import { Icon } from './shared';
import styles from './styles.module.css';

/** Goes away by itself once the docs have the first version with plugins. */
export default function ComingSoon({ boxed = false }) {
  const { needs, released } = usePluginData('plugin-store');
  if (released) return null;
  return (
    <aside className={clsx(styles.soon, boxed && styles.soonBoxed)} aria-label="Coming soon">
      <p className={clsx(!boxed && 'container')}>
        <strong>
          <Icon name="ph-clock-countdown" /> Coming soon
        </strong>{' '}
        <span>Plugins arrive with PinePods {needs}. Have a look around: you can&apos;t install them yet.</span>
      </p>
    </aside>
  );
}
