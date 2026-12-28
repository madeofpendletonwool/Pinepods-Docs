import React, { useEffect, useRef, useState } from 'react';
import clsx from 'clsx';
import Layout from '@theme/Layout';
import Link from '@docusaurus/Link';
import { HtmlClassNameProvider } from '@docusaurus/theme-common';
import { usePluginData } from '@docusaurus/useGlobalData';
import styles from './index.module.css';

const SHOTS = '/img/screenshots';
const RELEASES = 'https://github.com/madeofpendletonwool/PinePods/releases/latest';
const DEMO = 'https://try.pinepods.online';

// `focus` is the part of the screenshot that phones crop to.
const TOUR = [
  {
    id: 'inbox',
    label: 'Inbox',
    img: 'inbox.webp',
    focus: '12% 0',
    alt: 'The Inbox, with label filters and buttons under each episode',
    text: 'New episodes wait here until you decide. Queue them, save them, label them or dismiss them.',
    to: '/docs/Features/Inbox',
  },
  {
    id: 'discover',
    label: 'Discover',
    img: 'discover.webp',
    focus: '18% 0',
    alt: 'Discover, showing trending technology podcasts and fresh episodes',
    text: 'See what’s trending by category and play any episode without subscribing first.',
    to: '/docs/Features/ListenWithoutSubscribing',
  },
  {
    id: 'transcripts',
    label: 'Transcripts',
    img: 'episode-transcript.webp',
    focus: '32% 0',
    alt: 'An episode page with its transcript open',
    text: 'Read along, tap a line to jump there, and search what was said across your library.',
    to: '/docs/Features/Transcript',
  },
  {
    id: 'people',
    label: 'People',
    img: 'podcast-page.webp',
    focus: '15% 0',
    alt: 'A podcast’s page with its hosts and guests',
    text: 'See who’s on a show, then follow a host or guest to everything else they appear on.',
    to: '/docs/Features/Person',
  },
  {
    id: 'queue',
    label: 'Queue',
    img: 'queue.webp',
    focus: '100% 0',
    alt: 'The queue open beside the home page',
    text: 'One queue for all your devices. Drag it into order at your desk and play it in the car.',
    to: '/docs/Features/Queue',
  },
  {
    id: 'rewind',
    label: 'Rewind',
    img: 'rewind.webp',
    focus: '50% 50%',
    alt: 'Top podcasts in a yearly Rewind',
    text: 'Your month or year in podcasts, made from history that never leaves your server.',
    to: '/docs/Features/Statistics',
  },
];

// Colors are each theme's own, from the app.
const THEMES = [
  { id: 'forest-depths', name: 'Forest Depths', bg: '#1a2f1f', text: '#c9e4ca', accent: '#7fb685' },
  { id: 'nordic', name: 'Nordic', bg: '#3c4252', text: '#f6f5f4', accent: '#9fb6d3' },
  { id: 'sunset-horizon', name: 'Sunset Horizon', bg: '#2b1c2c', text: '#ffd9c0', accent: '#ff9e64' },
  { id: 'light', name: 'Light', bg: '#f9f9f9', text: '#3a3a3a', accent: '#0099e1' },
  { id: 'cyber-synthwave', name: 'Cyber Synthwave', bg: '#1a1721', text: '#eee6ff', accent: '#f92aad' },
  { id: 'dracula', name: 'Dracula', bg: '#282a36', text: '#f6f5f4', accent: '#6590fd' },
];

const PLATFORMS = [
  {
    icon: 'ph-globe-hemisphere-west',
    name: 'Web',
    text: 'Comes with the server. Nothing to install.',
    links: [['Try the demo', DEMO]],
  },
  {
    icon: 'ph-apple-logo',
    name: 'iPhone and iPad',
    text: 'Offline downloads, CarPlay and lock screen controls.',
    links: [['App Store', 'https://apps.apple.com/us/app/pinepods/id6751441116']],
  },
  {
    icon: 'ph-android-logo',
    name: 'Android',
    text: 'Offline downloads, Android Auto and a home screen widget.',
    links: [
      ['Google Play', 'https://play.google.com/store/apps/details?id=com.gooseberrydevelopment.pinepods'],
      ['IzzyOnDroid', 'https://apt.izzysoft.de/fdroid/index/apk/com.gooseberrydevelopment.pinepods'],
    ],
  },
  {
    icon: 'ph-desktop',
    name: 'Linux, Windows and macOS',
    text: 'Offline downloads, media keys, a tray icon and a mini player.',
    links: [
      ['Flathub', 'https://flathub.org/apps/com.gooseberrydevelopment.pinepods'],
      ['All downloads', RELEASES],
    ],
  },
  {
    icon: 'ph-terminal-window',
    name: 'Terminal',
    text: 'Firewood, a keyboard-driven client with cover art.',
    links: [['Get Firewood', '/docs/Firewood CLI/LoginPinepodsFirewood']],
  },
];

const INDEX = [
  {
    title: 'Listening',
    items: [
      ['Video podcasts', '/docs/Features/Video'],
      ['YouTube channels', '/docs/Features/YouTube'],
      ['Chapters', '/docs/Features/Chapters'],
      ['Speed, skips and silence trimming', '/docs/tutorial-basics/PlaybackSettings'],
      ['Send playback to another device', '/docs/Features/RemoteDevices'],
      ['Sleep timer', '/docs/Mobile/SleepTimer'],
    ],
  },
  {
    title: 'Organizing',
    items: [
      ['Smart playlists', '/docs/Features/smart-playlists'],
      ['Collections', '/docs/Features/Collections'],
      ['Automatic downloads', '/docs/Features/AutoDownload'],
      ['Podcasts from your own files', '/docs/Features/LocalPodcasts'],
      ['Library and transcript search', '/docs/Features/Search'],
      ['Shared episode links', '/docs/Features/SharedLinks'],
    ],
  },
  {
    title: 'Your server',
    items: [
      ['Accounts for the whole house', '/docs/tutorial-basics/user-management'],
      ['Single sign-on', '/docs/tutorial-extras/OIDC-setup'],
      ['Two-factor sign-in', '/docs/tutorial-basics/SettingUpMFA'],
      ['Scheduled backups', '/docs/tutorial-basics/Backup-Restore'],
      ['ntfy, Gotify and HTTP notifications', '/docs/tutorial-extras/SettingUpNotifications'],
      ['A documented API', '/docs/API/api_intro'],
    ],
  },
  {
    title: 'Other apps',
    items: [
      ['Built-in gpodder server', '/docs/tutorial-extras/gpodder-sync'],
      ['AntennaPod and Nextcloud sync', '/docs/tutorial-extras/gpodder-sync'],
      ['Your library as RSS feeds', '/docs/tutorial-extras/RSSFeeds'],
      ['OPML import and export', '/docs/tutorial-basics/Importing-Exporting'],
    ],
  },
];

const INSTALL = {
  docker: {
    label: 'One container',
    note: 'The database is a single SQLite file. Good for a household.',
    to: '/docs/intro#quick-start-one-container',
    code: `docker run -d --name pinepods -p 8040:8040 \\
  -v /home/user/pinepods/data:/opt/pinepods/data \\
  -v /home/user/pinepods/downloads:/opt/pinepods/downloads \\
  -v /home/user/pinepods/backups:/opt/pinepods/backups \\
  madeofpendletonwool/pinepods:latest`,
  },
  helm: {
    label: 'Kubernetes',
    note: 'The Helm chart. See the guide for the values to set.',
    to: '/docs/intro#helm-deployment',
    code: `helm repo add pinepods http://helm.pinepods.online
helm repo update
helm install pinepods pinepods/pinepods \\
  -f my-values.yaml \\
  --namespace pinepods --create-namespace`,
  },
};

// Arrow keys, Home and End move between tabs, as screen reader users expect.
function useTabKeys(count, select) {
  const refs = useRef([]);
  const onKeyDown = (event, index) => {
    const next = {
      ArrowRight: (index + 1) % count,
      ArrowLeft: (index - 1 + count) % count,
      Home: 0,
      End: count - 1,
    }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    select(next);
    refs.current[next]?.focus();
  };
  return [refs, onKeyDown];
}

function Hero() {
  return (
    <header className={styles.hero}>
      <div className={clsx('container', styles.heroInner)}>
        <h1 className={styles.heroTitle}>Your podcasts, on your own server</h1>
        <p className={styles.heroText}>
          PinePods is a free, open source podcast server with apps for the web, desktop, phone, car
          and terminal. Everyone at home gets an account, and every device picks up where the last
          one stopped.
        </p>
        <div className={styles.actions}>
          <Link className={styles.primary} to="/docs/intro">
            Get started
          </Link>
          <Link className={styles.secondary} href={DEMO}>
            Try the demo
          </Link>
        </div>
        <div className={styles.heroShots}>
          <img
            className={styles.heroWeb}
            src={`${SHOTS}/homepage.webp`}
            alt="The PinePods home page in a browser: continue listening, this week and recent episodes"
            width="1920"
            height="1200"
          />
          <img
            className={styles.heroPhone}
            src={`${SHOTS}/mobile-home.webp`}
            alt="The same library in the mobile app"
            width="720"
            height="1613"
          />
        </div>
      </div>
    </header>
  );
}

function Tour() {
  const [active, setActive] = useState(0);
  const [refs, onKeyDown] = useTabKeys(TOUR.length, setActive);
  const item = TOUR[active];
  return (
    <section className={styles.section}>
      <div className="container">
        <h2 className={styles.title}>Made for people who follow a lot of shows</h2>
        <div className={styles.tabs} role="tablist" aria-label="A tour of PinePods">
          {TOUR.map((tab, i) => (
            <button
              key={tab.id}
              ref={(el) => (refs.current[i] = el)}
              type="button"
              role="tab"
              id={`tour-${tab.id}`}
              aria-selected={i === active}
              aria-controls="tour-panel"
              tabIndex={i === active ? 0 : -1}
              className={clsx(styles.tab, i === active && styles.tabActive)}
              onClick={() => setActive(i)}
              onKeyDown={(e) => onKeyDown(e, i)}>
              {tab.label}
            </button>
          ))}
        </div>
        <div id="tour-panel" role="tabpanel" aria-labelledby={`tour-${item.id}`}>
          <p className={styles.tourText}>
            {item.text}{' '}
            <Link to={item.to} aria-label={`More about ${item.label}`}>
              Learn more
            </Link>
          </p>
          <img
            key={item.id}
            className={styles.shot}
            src={`${SHOTS}/${item.img}`}
            alt={item.alt}
            style={{ objectPosition: item.focus }}
            width="1920"
            height="1200"
            loading="lazy"
          />
        </div>
      </div>
    </section>
  );
}

function Platforms() {
  return (
    <section className={clsx(styles.section, styles.tinted)}>
      <div className={clsx('container', styles.platforms)}>
        <div>
          <h2 className={styles.title}>Leave off on one device, carry on from the next</h2>
          <ul className={styles.platformList}>
            {PLATFORMS.map((p) => (
              <li key={p.name}>
                <i className={`ph-fill ${p.icon}`} aria-hidden="true"></i>
                <div>
                  <h3>{p.name}</h3>
                  <p>{p.text}</p>
                  <p className={styles.platformLinks}>
                    {p.links.map(([label, to]) => (
                      <Link key={label} to={to}>
                        {label}
                      </Link>
                    ))}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </div>
        <div className={styles.platformShots}>
          <img
            className={styles.terminal}
            src={`${SHOTS}/firewood.webp`}
            alt="The episode feed in Firewood, the terminal client"
            width="1920"
            height="1228"
            loading="lazy"
          />
          <img
            className={styles.phone}
            src={`${SHOTS}/mobile-episode.webp`}
            alt="An episode page in the mobile app"
            width="720"
            height="1613"
            loading="lazy"
          />
        </div>
      </div>
    </section>
  );
}

function Themes() {
  const [active, setActive] = useState(0);
  const ref = useRef(null);
  const theme = THEMES[active];

  // Fetch the other screenshots once this is nearly on screen, so switching is instant.
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        THEMES.forEach((t) => {
          new Image().src = `${SHOTS}/themes/${t.id}.webp`;
        });
        observer.disconnect();
      },
      { rootMargin: '200px' }
    );
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  return (
    <section
      ref={ref}
      className={clsx(styles.section, styles.themes)}
      style={{ '--t-bg': theme.bg, '--t-text': theme.text, '--t-accent': theme.accent }}>
      <div className={clsx('container', styles.themesInner)}>
        <div>
          <h2 className={styles.title}>Pick a theme, or make your own</h2>
          <p>
            There are 25 built in, and a theme creator for everything else. Your choice follows your
            account across the web, desktop and mobile apps.
          </p>
          <div className={styles.swatches} role="group" aria-label="Preview a theme">
            {THEMES.map((t, i) => (
              <button
                key={t.id}
                type="button"
                aria-pressed={i === active}
                className={styles.swatch}
                onClick={() => setActive(i)}>
                <span
                  className={styles.swatchDot}
                  style={{ background: `linear-gradient(135deg, ${t.bg} 50%, ${t.accent} 50%)` }}></span>
                {t.name}
              </button>
            ))}
          </div>
          <Link className={styles.themeLink} to="/docs/Features/CustomThemes">
            Make a custom theme
          </Link>
        </div>
        <img
          src={`${SHOTS}/themes/${theme.id}.webp`}
          alt={`The home page in the ${theme.name} theme`}
          width="1440"
          height="900"
          loading="lazy"
        />
      </div>
    </section>
  );
}

function FeatureIndex() {
  return (
    <section className={styles.section}>
      <div className="container">
        <h2 className={styles.title}>And the rest of it</h2>
        <div className={styles.index}>
          {INDEX.map((group) => (
            <div key={group.title}>
              <h3>{group.title}</h3>
              <ul>
                {group.items.map(([label, to]) => (
                  <li key={label}>
                    <Link to={to}>{label}</Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <AiAndPlugins />
      </div>
    </section>
  );
}

function AiAndPlugins() {
  const { needs, released } = usePluginData('plugin-store');
  return (
    <div className={styles.pair}>
      <div>
        <h3>AI, only if you want it</h3>
        <p>
          Make transcripts for shows that don’t have them, and skip the ads. Run the models on your
          own hardware or connect a service you choose. It’s off until you set it up, and one switch
          hides it completely.
        </p>
        <Link to="/docs/AI/Overview">How the AI features work</Link>
      </div>
      <div>
        <h3>
          Plugins
          {!released && <span className={styles.soon}>Coming in {needs}</span>}
        </h3>
        <p>
          Small programs that run next to PinePods and add something it’s missing: a speaker to play
          on, or a place to send an episode. Each one can do only what you allow.
        </p>
        <Link to="/plugins">Browse plugins</Link>
        <Link to="/plugins/submit">Build your own</Link>
      </div>
    </div>
  );
}

function Install() {
  const keys = Object.keys(INSTALL);
  const [active, setActive] = useState(0);
  const [status, setStatus] = useState('Copy');
  const [refs, onKeyDown] = useTabKeys(keys.length, (i) => select(i));
  const option = INSTALL[keys[active]];

  const select = (i) => {
    setActive(i);
    setStatus('Copy');
  };
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(option.code);
      setStatus('Copied');
    } catch {
      setStatus('Couldn’t copy');
    }
    setTimeout(() => setStatus('Copy'), 2000);
  };

  return (
    <section className={clsx(styles.section, styles.install)}>
      <div className={clsx('container', styles.installInner)}>
        <div>
          <h2 className={styles.title}>Running in a few minutes</h2>
          <p>
            Start it, open port 8040 and create your account. It runs on anything from a Raspberry Pi
            to a Kubernetes cluster, on x86 or ARM.
          </p>
          <p>
            For a bigger server, use PostgreSQL or MariaDB with Valkey. You can start with SQLite and
            move later.
          </p>
          <div className={styles.actions}>
            <Link className={styles.primary} to="/docs/intro">
              Read the install guide
            </Link>
            <Link className={styles.secondary} to="/docs/choosing-a-setup">
              Compare setups
            </Link>
          </div>
        </div>
        <div className={styles.codeCard}>
          <div className={styles.codeBar}>
            <div role="tablist" aria-label="Ways to install">
              {keys.map((key, i) => (
                <button
                  key={key}
                  ref={(el) => (refs.current[i] = el)}
                  type="button"
                  role="tab"
                  id={`install-${key}`}
                  aria-selected={i === active}
                  aria-controls="install-panel"
                  tabIndex={i === active ? 0 : -1}
                  onClick={() => select(i)}
                  onKeyDown={(e) => onKeyDown(e, i)}>
                  {INSTALL[key].label}
                </button>
              ))}
            </div>
            <button type="button" className={styles.copy} onClick={copy} aria-live="polite">
              {status}
            </button>
          </div>
          <div id="install-panel" role="tabpanel" aria-labelledby={`install-${keys[active]}`}>
            <pre tabIndex={0}>
              <code>{option.code}</code>
            </pre>
            <p>
              {option.note} <Link to={option.to}>Full steps</Link>
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

function Community() {
  return (
    <section className={clsx(styles.section, styles.community)}>
      <div className="container">
        <h2 className={styles.title}>Free, GPLv3, and built in the open</h2>
        <p>
          Volunteers have translated PinePods into 39 languages. Ask a question, report a bug or send
          a pull request.
        </p>
        <p className={styles.communityLinks}>
          <Link href="https://github.com/madeofpendletonwool/PinePods">GitHub</Link>
          <Link href="https://discord.com/invite/bKzHRa4GNc">Discord</Link>
          <Link href="https://matrix.to/#/#pinepods:matrix.org">Matrix</Link>
          <Link to="/blog">Blog</Link>
        </p>
      </div>
    </section>
  );
}

export default function Home() {
  return (
    <HtmlClassNameProvider className="pp-home">
      <Layout
        title="Your podcasts, on your own server"
        description="PinePods is a free, open source podcast server with apps for the web, desktop, phone, car and terminal. Self-hosted, with an account for everyone at home.">
        <Hero />
        <main>
          <Tour />
          <Platforms />
          <Themes />
          <FeatureIndex />
          <Install />
          <Community />
        </main>
      </Layout>
    </HtmlClassNameProvider>
  );
}
