import React, { useEffect, useMemo, useRef, useState } from 'react';
import clsx from 'clsx';
import Layout from '@theme/Layout';
import Link from '@docusaurus/Link';
import { useHistory, useLocation } from '@docusaurus/router';
import { usePluginData } from '@docusaurus/useGlobalData';
import { CATEGORIES } from '../../plugin-store/rules';
import { Badge, Icon } from './shared';
import styles from './styles.module.css';

const byName = (a, b) => a.name.localeCompare(b.name, 'en');
const SORTS = {
  updated: { label: 'Recently updated', compare: (a, b) => b.updated.localeCompare(a.updated) || byName(a, b) },
  added: { label: 'Newest', compare: (a, b) => b.added.localeCompare(a.added) || byName(a, b) },
  name: { label: 'Name', compare: byName },
};
const NO_FILTERS = { q: '', category: '', sort: 'updated' };

function readFilters(search) {
  const params = new URLSearchParams(search);
  const category = params.get('category') || '';
  const sort = params.get('sort') || '';
  return {
    q: (params.get('q') || '').slice(0, 100),
    category: Object.hasOwn(CATEGORIES, category) ? category : '',
    sort: Object.hasOwn(SORTS, sort) ? sort : NO_FILTERS.sort,
  };
}

function writeFilters({ q, category, sort }) {
  const params = new URLSearchParams();
  if (q.trim()) params.set('q', q.trim());
  if (category) params.set('category', category);
  if (sort !== NO_FILTERS.sort) params.set('sort', sort);
  const text = params.toString();
  return text ? `?${text}` : '';
}

// The address holds the filters, so a search can be shared and survives going back.
function useFilters() {
  const history = useHistory();
  const location = useLocation();
  const [filters, setFilters] = useState(NO_FILTERS);
  const written = useRef('');

  useEffect(() => {
    if (location.search === written.current) return;
    written.current = location.search;
    setFilters(readFilters(location.search));
  }, [location.search]);

  useEffect(() => {
    const search = writeFilters(filters);
    if (search === writeFilters(readFilters(written.current))) return undefined;
    // Browsers limit how often the address may change, so typing waits for a pause.
    const timer = setTimeout(() => {
      written.current = search;
      history.replace({ pathname: location.pathname, search, hash: location.hash });
    }, 250);
    return () => clearTimeout(timer);
  }, [filters]); // eslint-disable-line react-hooks/exhaustive-deps

  return [filters, (change) => setFilters((current) => ({ ...current, ...change }))];
}

function matches(card, words) {
  const text = [card.name, card.tagline, card.author, CATEGORIES[card.category].label, ...card.keywords]
    .join(' ')
    .toLowerCase();
  return words.every((word) => text.includes(word));
}

function Card({ card }) {
  const category = CATEGORIES[card.category];
  return (
    <li className={styles.card}>
      <div className={styles.cardTop}>
        <img className={styles.cardIcon} src={card.icon} alt="" width="64" height="64" loading="lazy" />
        <div className={styles.cardHead}>
          <h2 className={styles.cardName}>
            <Link className={styles.cardLink} to={`/plugins/${card.id}`}>
              {card.name}
            </Link>
          </h2>
          <span className={styles.cardAuthor}>by {card.author}</span>
        </div>
      </div>
      <p className={styles.cardTagline}>{card.tagline}</p>
      <div className={styles.cardFoot}>
        <span className={styles.cardCategory}>
          <Icon name={category.icon} weight="regular" /> {category.label}
        </span>
        <Badge official={card.official} />
      </div>
    </li>
  );
}

function BuildCard() {
  return (
    <li className={clsx(styles.card, styles.buildCard)}>
      <h2 className={styles.cardName}>
        <Icon name="ph-plus-circle" weight="regular" className={styles.buildIcon} />
        <Link className={styles.cardLink} to="/plugins/submit">
          Build your own
        </Link>
      </h2>
      <p className={styles.cardTagline}>
        Start from our template, in any language that runs in a container, and add it here with a pull request.
      </p>
    </li>
  );
}

export default function StorePage({ catalog }) {
  const { docs, needs, released } = usePluginData('plugin-store');
  const cards = useMemo(
    () => catalog.cards.map((card, i) => ({ ...card, icon: catalog.images[`icon${i}`] })),
    [catalog],
  );
  const [filters, setFilters] = useFilters();
  const search = useRef(null);

  const words = filters.q.toLowerCase().split(/\s+/).filter(Boolean);
  const shown = cards
    .filter((card) => (!filters.category || card.category === filters.category) && matches(card, words))
    .sort(SORTS[filters.sort].compare);
  const filtered = Boolean(words.length || filters.category);
  // Only the categories that have something in them, and the one an address asked for.
  const categories = Object.keys(CATEGORIES).filter(
    (key) => key === filters.category || cards.some((card) => card.category === key),
  );

  const reset = () => {
    setFilters({ q: '', category: '' });
    search.current?.focus();
  };

  return (
    <Layout
      title="Plugins"
      description="Plugins for PinePods: speakers, automations and integrations that run next to your own server and do only what you allow.">
      <main className={styles.page}>
        <header className={styles.band}>
          <div className="container">
            <h1 className={styles.bandTitle}>Plugins</h1>
            <p className={styles.bandText}>
              Small programs that add something to PinePods, such as a speaker to play on or a place to send an
              episode. They run on your own machine, next to PinePods, and can do only what you allow.
            </p>
            <div className={styles.buttons}>
              <Link className={styles.primary} to="/plugins/submit">
                <Icon name="ph-hammer" weight="bold" /> Build your own
              </Link>
              <Link className={styles.secondaryOnDark} to={docs}>
                How plugins work
              </Link>
            </div>
            {!released && (
              <p className={styles.bandNote}>
                <Icon name="ph-info" /> Plugins need PinePods {needs}, which isn&apos;t released yet.
              </p>
            )}
          </div>
        </header>

        <div className={clsx('container', styles.body)}>
          {cards.length > 0 && (
            <>
              <noscript>
                <style>{`.${styles.toolbar}{display:none}`}</style>
              </noscript>
              <form className={styles.toolbar} role="search" onSubmit={(event) => event.preventDefault()}>
                <label className={styles.search}>
                  <span className={styles.hidden}>Search plugins</span>
                  <Icon name="ph-magnifying-glass" weight="bold" />
                  <input
                    ref={search}
                    type="search"
                    value={filters.q}
                    maxLength={100}
                    placeholder="Search plugins"
                    onChange={(event) => setFilters({ q: event.target.value })}
                  />
                </label>
                <label className={styles.sort}>
                  <span>Sort by</span>
                  <select value={filters.sort} onChange={(event) => setFilters({ sort: event.target.value })}>
                    {Object.entries(SORTS).map(([key, { label }]) => (
                      <option key={key} value={key}>
                        {label}
                      </option>
                    ))}
                  </select>
                </label>
                <div className={styles.chips} role="group" aria-label="Category">
                  {['', ...categories].map((key) => (
                    <button
                      key={key}
                      type="button"
                      className={styles.chip}
                      aria-pressed={filters.category === key}
                      onClick={() => setFilters({ category: key })}>
                      {key && <Icon name={CATEGORIES[key].icon} weight="regular" />}
                      {key ? CATEGORIES[key].label : 'All'}
                    </button>
                  ))}
                </div>
              </form>
            </>
          )}

          <p className={styles.hidden} role="status">
            {filtered ? `${shown.length} ${shown.length === 1 ? 'plugin' : 'plugins'} found` : ''}
          </p>

          {shown.length > 0 || !filtered ? (
            <ul className={styles.grid}>
              {shown.map((card) => (
                <Card key={card.id} card={card} />
              ))}
              {!filtered && <BuildCard />}
            </ul>
          ) : (
            <div className={styles.empty}>
              <Icon name="ph-magnifying-glass" weight="regular" className={styles.emptyIcon} />
              <h2>No plugins found</h2>
              <p>
                {words.length > 0 ? (
                  <>
                    Nothing matches <strong>{filters.q.trim()}</strong>
                    {filters.category && <> in {CATEGORIES[filters.category].label}</>}.
                  </>
                ) : (
                  <>There&apos;s nothing in {CATEGORIES[filters.category].label} yet.</>
                )}{' '}
                If you can&apos;t find what you need, you could build it.
              </p>
              <div className={styles.buttons}>
                <button type="button" className={styles.secondary} onClick={reset}>
                  Show all plugins
                </button>
                <Link className={styles.secondary} to="/plugins/submit">
                  Build your own
                </Link>
              </div>
            </div>
          )}

          <dl className={styles.legend}>
            <div>
              <dt>
                <Badge official />
              </dt>
              <dd>Made and looked after by the PinePods project.</dd>
            </div>
            <div>
              <dt>
                <Badge />
              </dt>
              <dd>Made by someone else. We check the entry here, but we don&apos;t audit the code.</dd>
            </div>
          </dl>
        </div>
      </main>
    </Layout>
  );
}
