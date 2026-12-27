import React, { useEffect, useRef } from 'react';
import clsx from 'clsx';
import Link from '@docusaurus/Link';
import { usePluginData } from '@docusaurus/useGlobalData';
import styles from './HomepageFeatures.module.css';

// Hook for scroll-triggered animations
const useScrollAnimation = () => {
  const ref = useRef();

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          entry.target.classList.add(styles.animate);
        }
      },
      { threshold: 0.1, rootMargin: '0px 0px -10% 0px' }
    );

    if (ref.current) {
      observer.observe(ref.current);
    }

    return () => {
      if (ref.current) {
        observer.unobserve(ref.current);
      }
    };
  }, []);

  return ref;
};

const PerformanceSection = () => {
  const animRef = useScrollAnimation();
  
  return (
    <section className={styles.performanceSection} ref={animRef}>
      <div className="container">
        <div className={styles.performanceContent}>
          <h2 className={styles.sectionTitle}><i className="ph-fill ph-lightning"></i> Built with Rust Throughout</h2>
          <p className={styles.sectionSubtitle}>
            Full-stack Rust power: Lightning-fast backend + WebAssembly frontend. The complete performance package.
          </p>
          <div className={styles.performanceStats}>
            <div className={styles.performanceStat}>
              <i className={`ph-fill ph-lightning ${styles.statIcon}`}></i>
              <span className={styles.statLabel}>Rust Backend</span>
              <span className={styles.statDescription}>Zero-overhead server processing</span>
            </div>
            <div className={styles.performanceStat}>
              <i className={`ph-fill ph-globe-hemisphere-west ${styles.statIcon}`}></i>
              <span className={styles.statLabel}>WASM Frontend</span>
              <span className={styles.statDescription}>Native-speed web experience</span>
            </div>
            <div className={styles.performanceStat}>
              <i className={`ph-fill ph-rocket-launch ${styles.statIcon}`}></i>
              <span className={styles.statLabel}>Sub-second Response</span>
              <span className={styles.statDescription}>Instant everything, everywhere</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

const WhatIsSection = () => {
  const animRef = useScrollAnimation();
  const [activeCategory, setActiveCategory] = React.useState('podcasts');

  const categories = {
    podcasts: {
      title: 'Podcasts',
      icon: 'ph-microphone',
      description: 'Subscribe to your favorite podcasts and discover new ones with search powered by Podcast Index and iTunes. Your library is the same on all your devices.',
      features: ['Smart discovery', 'Instant sync', 'Offline support', 'Episode management']
    },
    youtube: {
      title: 'YouTube Channels',
      icon: 'ph-youtube-logo',
      description: 'Subscribe to YouTube channels like any other podcast. New videos show up as audio episodes beside everything else you follow.',
      features: ['Auto audio extraction', 'Channel subscriptions', 'Background downloads', 'Metadata preservation']
    },
    sync: {
      title: 'Universal Sync',
      icon: 'ph-arrows-clockwise',
      description: 'Everything syncs everywhere. Your listening position, settings, themes, playlists, and subscriptions follow you across web, mobile, desktop, and terminal clients.',
      features: ['Real-time sync', 'Cross-platform', 'Offline resilience', 'Conflict resolution']
    },
    selfhosted: {
      title: 'Self-Hosted',
      icon: 'ph-house',
      description: 'Your data stays in your own database. Start with a single container and SQLite, or run PostgreSQL or MariaDB on anything from a Raspberry Pi to a Kubernetes cluster.',
      features: ['Full ownership', 'Privacy first', 'No vendor lock-in', 'Custom RSS feeds']
    }
  };

  return (
    <section className={styles.whatIsSection} ref={animRef}>
      <div className="container">
        <div className={styles.whatIsContent}>
          <h2 className={styles.sectionTitle}>What is PinePods?</h2>
          <div className={styles.categoryNav}>
            {Object.entries(categories).map(([key, category]) => (
              <button
                key={key}
                className={`${styles.categoryButton} ${activeCategory === key ? styles.active : ''}`}
                onClick={() => setActiveCategory(key)}
              >
                <i className={`${category.icon} ${styles.categoryIcon}`}></i>
                <span>{category.title}</span>
              </button>
            ))}
          </div>
          <div className={styles.categoryContent}>
            <div className={styles.categoryDescription}>
              <h3>{categories[activeCategory].title}</h3>
              <p>{categories[activeCategory].description}</p>
              <div className={styles.categoryFeatures}>
                {categories[activeCategory].features.map((feature, index) => (
                  <div key={index} className={styles.feature}>
                    <i className="ph-fill ph-check-circle"></i>
                    <span>{feature}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

const SyncSection = () => {
  const animRef = useScrollAnimation();
  
  return (
    <section className={styles.syncSection} ref={animRef}>
      <div className="container">
        <div className={styles.syncContent}>
          <h2 className={styles.sectionTitle}><i className="ph-fill ph-arrows-clockwise"></i> Universal Synchronization</h2>
          <p className={styles.sectionSubtitle}>
            Everything syncs. Everywhere. Instantly. Your listening position, settings, themes, subscriptions - it all follows you.
          </p>
          <div className={styles.syncFeatures}>
            <div className={styles.syncFeature}>
              <i className={`ph-fill ph-crosshair ${styles.syncIcon}`}></i>
              <h3>Timestamp Sync</h3>
              <p>Pick up exactly where you left off on any device. Down to the second.</p>
            </div>
            <div className={styles.syncFeature}>
              <i className={`ph-fill ph-palette ${styles.syncIcon}`}></i>
              <h3>Settings & Themes</h3>
              <p>Your preferences, themes, and settings sync seamlessly across all apps.</p>
            </div>
            <div className={styles.syncFeature}>
              <i className={`ph-fill ph-playlist ${styles.syncIcon}`}></i>
              <h3>Smart Playlists</h3>
              <p>Intelligent playlists that sync across devices with custom rules and filters.</p>
            </div>
            <div className={styles.syncFeature}>
              <i className={`ph-fill ph-link ${styles.syncIcon}`}></i>
              <h3>gpodder Sync</h3>
              <p>A built-in gpodder server for apps like AntennaPod, or sync with your own gpodder server (oPodSync, PodFetch) or Nextcloud.</p>
            </div>
            <div className={styles.syncFeature}>
              <i className={`ph-fill ph-youtube-logo ${styles.syncIcon}`}></i>
              <h3>YouTube Channels</h3>
              <p>Follow YouTube channels next to your podcasts, with the same queue and progress.</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

const AppsSection = () => {
  const animRef = useScrollAnimation();
  
  return (
    <section className={styles.appsSection} ref={animRef}>
      <div className="container">
        <div className={styles.appsContent}>
          <h2 className={styles.sectionTitle}><i className="ph-fill ph-devices"></i> Apps for Every Platform</h2>
          <p className={styles.sectionSubtitle}>
            Native apps, CLI tools, and web clients. Access your podcasts however you want, wherever you are.
          </p>
          <div className={styles.appsList}>
            <div className={styles.appCard}>
              <i className={`ph-fill ph-device-mobile ${styles.appIcon}`}></i>
              <h3>iOS App</h3>
              <p>Offline downloads, CarPlay and lock screen controls</p>
              <div className={styles.appStatus}>Available</div>
            </div>
            <div className={styles.appCard}>
              <i className={`ph-fill ph-android-logo ${styles.appIcon}`}></i>
              <h3>Android App</h3>
              <p>Offline downloads, Android Auto and a home screen widget</p>
              <div className={styles.appStatus}>Available</div>
            </div>
            <div className={styles.appCard}>
              <i className={`ph-fill ph-globe-hemisphere-west ${styles.appIcon}`}></i>
              <h3>Web App (WASM)</h3>
              <p>Rust-powered WebAssembly frontend for lightning-fast web experience</p>
              <div className={styles.appStatus}>Available</div>
            </div>
            <div className={styles.appCard}>
              <i className={`ph-fill ph-desktop ${styles.appIcon}`}></i>
              <h3>Desktop Apps</h3>
              <p>Windows, macOS and Linux, with offline downloads, a tray icon and a mini player</p>
              <div className={styles.appStatus}>Available</div>
            </div>
            <div className={styles.appCard}>
              <i className={`ph-fill ph-terminal ${styles.appIcon}`}></i>
              <h3>Firewood</h3>
              <p>Pinepods in your terminal, with keyboard control and cover art</p>
              <div className={styles.appStatus}>Available</div>
            </div>
          </div>
          
          <div className={styles.anyDeviceSection}>
            <h3>Want PinePods on Another Device?</h3>
            <p>
              Have a Smart TV, car system, or other device you'd like to see PinePods on? 
              Let us know on <a href="https://discord.com/invite/bKzHRa4GNc">Discord</a> or 
              <a href="https://github.com/madeofpendletonwool/PinePods/issues"> GitHub</a>! 
              We're always looking to expand platform support.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};

const DeploymentSection = () => {
  const animRef = useScrollAnimation();
  
  return (
    <section className={styles.deploymentSection} ref={animRef}>
      <div className="container">
        <div className={styles.deploymentContent}>
          <h2 className={styles.sectionTitle}><i className="ph-fill ph-rocket-launch"></i> Deploy Anywhere</h2>
          <p className={styles.sectionSubtitle}>
            From Raspberry Pi to enterprise Kubernetes clusters. If it runs Linux, it runs PinePods.
          </p>
          <div className={styles.deploymentOptions}>
            <div className={styles.deploymentCard}>
              <i className={`ph-fill ph-container ${styles.deploymentIcon}`}></i>
              <h3>Docker Compose</h3>
              <p>A single container with SQLite, or Compose with PostgreSQL and Valkey</p>
            </div>
            <div className={styles.deploymentCard}>
              <i className={`ph-fill ph-circles-three ${styles.deploymentIcon}`}></i>
              <h3>Kubernetes + Helm</h3>
              <p>Production-ready Helm charts for scalable Kubernetes deployments</p>
            </div>
            <div className={styles.deploymentCard}>
              <i className={`ph-fill ph-cpu ${styles.deploymentIcon}`}></i>
              <h3>Raspberry Pi & SoCs</h3>
              <p>Perfect for single-board computers and ARM-based systems</p>
            </div>
            <div className={styles.deploymentCard}>
              <i className={`ph-fill ph-server ${styles.deploymentIcon}`}></i>
              <h3>Rack Mount Servers</h3>
              <p>Enterprise-grade deployment on dedicated server hardware</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

const FeaturesGrid = () => {
  const animRef = useScrollAnimation();
  
  return (
    <section className={styles.featuresGrid} ref={animRef}>
      <div className="container">
        <h2 className={styles.sectionTitle}><i className="ph-fill ph-crown-simple"></i> All the Paid Features, at Zero Cost</h2>
        <div className={styles.gridContainer}>
          <div className={styles.featureCard}>
            <i className={`ph-fill ph-tray ${styles.featureIcon}`}></i>
            <h3>Inbox & Labels</h3>
            <p>Sort through new episodes in one place, and label the ones you want to come back to.</p>
          </div>
          <div className={styles.featureCard}>
            <i className={`ph-fill ph-sparkle ${styles.featureIcon}`}></i>
            <h3>Rewind & Statistics</h3>
            <p>Detailed listening stats, and a story of your month or year.</p>
          </div>
          <div className={styles.featureCard}>
            <i className={`ph-fill ph-text-align-left ${styles.featureIcon}`}></i>
            <h3>Transcripts & Chapters</h3>
            <p>Read along, jump to any line or chapter, and search inside transcripts.</p>
          </div>
          <div className={styles.featureCard}>
            <i className={`ph-fill ph-robot ${styles.featureIcon}`}></i>
            <h3>AI, If You Want It</h3>
            <p>Make transcripts and skip ads on your own hardware or a service you choose. Off by default.</p>
          </div>
          <div className={styles.featureCard}>
            <i className={`ph-fill ph-magnifying-glass ${styles.featureIcon}`}></i>
            <h3>Discovery</h3>
            <p>Search Podcast Index, iTunes and YouTube, browse what&rsquo;s trending, and listen without subscribing.</p>
          </div>
          <div className={styles.featureCard}>
            <i className={`ph-fill ph-video-camera ${styles.featureIcon}`}></i>
            <h3>Video Podcasts</h3>
            <p>Watch video episodes in the same player, with the same queue and progress.</p>
          </div>
          <div className={styles.featureCard}>
            <i className={`ph-fill ph-devices ${styles.featureIcon}`}></i>
            <h3>Remote Playback</h3>
            <p>See what&rsquo;s playing on your other devices, control it, or move it to the one you&rsquo;re on.</p>
          </div>
          <div className={styles.featureCard}>
            <i className={`ph-fill ph-sliders ${styles.featureIcon}`}></i>
            <h3>Playback Your Way</h3>
            <p>Speed, silence trimming, and intro and outro skips, set for each podcast.</p>
          </div>
          <div className={styles.featureCard}>
            <i className={`ph-fill ph-bell ${styles.featureIcon}`}></i>
            <h3>Notifications</h3>
            <p>Hear about new episodes through ntfy, Gotify, or any HTTP service.</p>
          </div>
          <div className={styles.featureCard}>
            <i className={`ph-fill ph-archive ${styles.featureIcon}`}></i>
            <h3>Archiving</h3>
            <p>Automatic server downloads, local podcasts from your own files, and scheduled backups.</p>
          </div>
          <div className={styles.featureCard}>
            <i className={`ph-fill ph-broadcast ${styles.featureIcon}`}></i>
            <h3>RSS & OPML</h3>
            <p>Bring your subscriptions from another app, and use your library as RSS feeds anywhere.</p>
          </div>
          <div className={styles.featureCard}>
            <i className={`ph-fill ph-shield-check ${styles.featureIcon}`}></i>
            <h3>Multi-User, MFA & OIDC</h3>
            <p>A separate library for everyone in the house, with two-factor and single sign-on.</p>
          </div>
        </div>
      </div>
    </section>
  );
};

const ScreenshotsSection = () => {
  const animRef = useScrollAnimation();
  
  return (
    <section className={styles.screenshotsSection} ref={animRef}>
      <div className="container">
        <div className={styles.screenshotsContent}>
          <h2 className={styles.sectionTitle}><i className="ph-fill ph-image"></i> Don't Take My Word For It</h2>
          <p className={styles.sectionSubtitle}>
            See PinePods in action across all platforms. Beautiful, consistent, and powerful everywhere.
          </p>
          <div className={styles.screenshotGrid}>
            <div className={styles.screenshotCard}>
              <img
                src="/img/screenshots/homepage.webp"
                alt="PinePods Web Interface"
                className={styles.screenshotImage}
              />
              <div className={styles.screenshotInfo}>
                <h3>Web Interface (WASM)</h3>
                <p>A lightning-fast Rust WebAssembly frontend that feels native in the browser. It comes with the server.</p>
                <a href="https://try.pinepods.online" className={styles.downloadLink}>Try the demo</a>
              </div>
            </div>
            <div className={styles.screenshotCard}>
              <img
                src="/img/screenshots/podcast-page.webp"
                alt="PinePods podcast detail view"
                className={styles.screenshotImage}
              />
              <div className={styles.screenshotInfo}>
                <h3>Rich Podcast Pages</h3>
                <p>Chapters, transcripts, people, and funding info &mdash; all in one place.</p>
              </div>
            </div>
            <div className={styles.screenshotCard}>
              <img
                src="/img/screenshots/mobile-home.webp"
                alt="PinePods Android App"
                className={styles.screenshotImage}
              />
              <div className={styles.screenshotInfo}>
                <h3>Mobile Apps</h3>
                <p>Native iOS and Android clients with background playback and offline support.</p>
                <a href="https://apps.apple.com/us/app/pinepods/id6751441116" className={styles.downloadLink}>Download on App Store</a>
                <a href="https://play.google.com/store/apps/details?id=com.gooseberrydevelopment.pinepods" className={styles.downloadLink}>Get it on Google Play</a>
              </div>
            </div>
            <div className={styles.screenshotCard}>
              <img
                src="/img/screenshots/podcasts.webp"
                alt="The podcast library, as the desktop app shows it"
                className={styles.screenshotImage}
              />
              <div className={styles.screenshotInfo}>
                <h3>Desktop App</h3>
                <p>The same interface in its own window on Windows, macOS, and Linux, plus offline downloads and media keys.</p>
                <a href="https://github.com/madeofpendletonwool/PinePods/releases" className={styles.downloadLink}>Download from Releases</a>
              </div>
            </div>
            <div className={styles.screenshotCard}>
              <img
                src="/img/screenshots/firewood.webp"
                alt="PinePods CLI TUI - Firewood"
                className={styles.screenshotImage}
              />
              <div className={styles.screenshotInfo}>
                <h3>Terminal (Firewood)</h3>
                <p>A beautiful terminal interface for power users who live in the shell.</p>
                <a href="https://github.com/madeofpendletonwool/pinepods-firewood" className={styles.downloadLink}>Download Firewood</a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

const PluginsSection = () => {
  const animRef = useScrollAnimation();
  const { needs, released } = usePluginData('plugin-store');

  return (
    <section className={styles.pluginsSection} ref={animRef}>
      <div className="container">
        {!released && <p className={styles.pluginsSoon}>Coming soon</p>}
        <h2 className={styles.sectionTitle}><i className="ph-fill ph-plugs-connected"></i> Add What You're Missing</h2>
        <p className={styles.sectionSubtitle}>
          Plugins are small programs that run next to PinePods: a speaker to play on, or a place to send
          an episode. Each one can do only what you allow.
        </p>
        <div className={styles.ctaButtons}>
          <Link to="/plugins" className={styles.pluginsButton}>
            Browse plugins
          </Link>
          <Link to="/plugins/submit" className={styles.pluginsButtonSecondary}>
            Build your own
          </Link>
        </div>
        <p className={styles.pluginsNote}>Needs PinePods {needs} or newer.</p>
      </div>
    </section>
  );
};

const CTASection = () => {
  const animRef = useScrollAnimation();
  
  return (
    <section className={styles.ctaSection} ref={animRef}>
      <div className="container">
        <div className={styles.ctaContent}>
          <h2>Ready to Own Your Podcast Experience?</h2>
          <p>Join tons of users who've taken control of their podcast ecosystem with the most feature-complete self-hosted solution available.</p>
          <div className={styles.ctaButtons}>
            <a href="/docs/intro" className={styles.ctaButton}>
              Start Self-Hosting
            </a>
            <a href="https://try.pinepods.online" className={styles.ctaButtonSecondary}>
              Try Demo
            </a>
          </div>
        </div>
      </div>
    </section>
  );
};

export default function HomepageFeatures() {
  return (
    <>
      <PerformanceSection />
      <WhatIsSection />
      <SyncSection />
      <DeploymentSection />
      <AppsSection />
      <FeaturesGrid />
      <ScreenshotsSection />
      <PluginsSection />
      <CTASection />
    </>
  );
}