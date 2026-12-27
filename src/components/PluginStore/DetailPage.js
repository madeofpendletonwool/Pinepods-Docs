import React from 'react';
import clsx from 'clsx';
import Layout from '@theme/Layout';
import Link from '@docusaurus/Link';
import CodeBlock from '@theme/CodeBlock';
import { usePluginData } from '@docusaurus/useGlobalData';
import { CATEGORIES, PLATFORMS, SCOPES } from '../../plugin-store/rules';
import ComingSoon from './ComingSoon';
import { Badge, Icon, REPORT_URL, formatDate } from './shared';
import Gallery from './Gallery';
import Readme from './Readme';
import styles from './styles.module.css';

// Addresses from an entry: checked when the site is built, and never vouched for.
function OutLink({ href, children, className }) {
  return (
    <a href={href} rel="nofollow noopener" className={className}>
      {children}
    </a>
  );
}

function Facts({ plugin }) {
  const category = CATEGORIES[plugin.category];
  const rows = [
    ['Version', plugin.version],
    ['Needs', `PinePods ${plugin.min_pinepods} or newer`],
    [
      'Made by',
      <OutLink key="author" href={`https://github.com/${plugin.author.github}`}>
        {plugin.author.name}
      </OutLink>,
    ],
    ['License', plugin.license],
    [
      'Category',
      <Link key="category" to={`/plugins?category=${plugin.category}`}>
        {category.label}
      </Link>,
    ],
    ['Runs on', plugin.platforms.map((p) => <span key={p}>{PLATFORMS[p]}</span>)],
    ['Updated', formatDate(plugin.updated)],
    ['Added', formatDate(plugin.added)],
  ];
  return (
    <aside className={styles.facts} aria-label="About this plugin">
      <dl>
        {rows.map(([name, value]) => (
          <div key={name}>
            <dt>{name}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
      <ul className={styles.factLinks}>
        <li>
          <OutLink href={plugin.repository}>
            <Icon name="ph-code" weight="regular" /> Source code
          </OutLink>
        </li>
        {plugin.links?.docs && (
          <li>
            <OutLink href={plugin.links.docs}>
              <Icon name="ph-book-open" weight="regular" /> Documentation
            </OutLink>
          </li>
        )}
        {plugin.links?.issues && (
          <li>
            <OutLink href={plugin.links.issues}>
              <Icon name="ph-bug" weight="regular" /> Report a problem to its author
            </OutLink>
          </li>
        )}
        <li>
          <a href={REPORT_URL}>
            <Icon name="ph-flag" weight="regular" /> Report a harmful plugin to PinePods
          </a>
        </li>
      </ul>
    </aside>
  );
}

function Settings({ environment }) {
  return (
    <>
      <p>Settings you can add or change under <code>environment</code>:</p>
      <dl className={styles.settings}>
        {environment.map((env) => (
          <div key={env.name}>
            <dt>
              <code>{env.name}</code>
              {env.required && <span className={styles.tag}>needed</span>}
              {env.secret && <span className={styles.tag}>secret</span>}
            </dt>
            <dd>
              {env.description}
              {env.default && (
                <span className={styles.default}>
                  Default: <code>{env.default}</code>
                </span>
              )}
            </dd>
          </div>
        ))}
      </dl>
    </>
  );
}

function Install({ plugin }) {
  const hasSettings = plugin.scopes.includes('interface');
  return (
    <ol className={styles.steps}>
      <li>
        <h3>Allow plugins on your server</h3>
        <p>
          An admin opens <strong>Settings → Server → Plugin access</strong> in PinePods and turns on{' '}
          <strong>Allow plugins</strong>. This is needed once, whatever the number of plugins.
        </p>
      </li>
      <li>
        <h3>Create it in PinePods</h3>
        <p>
          Open <strong>Settings → Plugins</strong>, choose <strong>Create plugin</strong>, name it {plugin.name} and
          tick exactly {plugin.scopes.length === 1 ? 'this' : 'these'}:
        </p>
        <ul className={styles.ticks}>
          {plugin.scopes.map((scope) => (
            <li key={scope}>
              <Icon name="ph-check-square" /> {SCOPES[scope].label}
            </li>
          ))}
        </ul>
        <p>Copy the token it gives you. It&apos;s shown only once.</p>
      </li>
      <li>
        <h3>Start the plugin</h3>
        <p>
          Save this as <code>compose.yaml</code> in a new folder. Put in the token and the address at which this computer reaches your PinePods,
          then run <code>docker compose up -d</code> there.
        </p>
        <CodeBlock language="yaml" title="compose.yaml">
          {plugin.compose}
        </CodeBlock>
        <details className={styles.details}>
          <summary>Keep the token out of this file with a Docker secret</summary>
          <p>
            Put only the token in a file called <code>pinepods_token.txt</code> next to <code>compose.yaml</code>, and
            use this instead. The plugin reads the token from the file named in <code>PINEPODS_TOKEN_FILE</code>.
          </p>
          <CodeBlock language="yaml" title="compose.yaml">
            {plugin.composeSecret}
          </CodeBlock>
        </details>
        {plugin.environment?.length > 0 && <Settings environment={plugin.environment} />}
      </li>
      <li>
        <h3>{hasSettings ? 'Finish its settings' : 'Check that it works'}</h3>
        <p>
          {hasSettings ? (
            <>
              Go back to <strong>Settings → Plugins</strong>. Once the plugin has connected, choose <strong>Settings</strong>{' '}
              next to it and fill them in.
            </>
          ) : (
            <>
              Go back to <strong>Settings → Plugins</strong>. It says when the plugin was last used, which should be
              just now. If it says never, look at <code>docker compose logs</code>.
            </>
          )}
        </p>
      </li>
    </ol>
  );
}

export default function DetailPage({ plugin }) {
  const { docs, released } = usePluginData('plugin-store');
  const shots = plugin.screenshots.map((shot, i) => ({ ...shot, src: plugin.images[`shot${i}`] }));

  return (
    <Layout title={`${plugin.name} plugin`} description={plugin.tagline}>
      <main className={clsx('plugin-page', styles.page)}>
        <ComingSoon />
        <div className={clsx('container', styles.detail)}>
          <nav aria-label="Breadcrumb" className={styles.back}>
            <Link to="/plugins">
              <Icon name="ph-arrow-left" weight="bold" /> All plugins
            </Link>
          </nav>

          <header className={styles.head}>
            <img src={plugin.images.icon} alt="" width="112" height="112" />
            <div>
              <h1>{plugin.name}</h1>
              <p className={styles.headTagline}>{plugin.tagline}</p>
              <p className={styles.headBy}>
                <Badge official={plugin.official} /> <span>by {plugin.author.name}</span>
              </p>
            </div>
            <div className={clsx(styles.buttons, styles.headButtons)}>
              <a className={styles.primary} href="#install">
                <Icon name="ph-download-simple" weight="bold" /> Install
              </a>
            </div>
          </header>

          {released && !plugin.released && (
            <p className={styles.notice}>
              <Icon name="ph-info" />
              <span>
                This needs PinePods {plugin.min_pinepods}, which isn&apos;t released yet.
              </span>
            </p>
          )}

          <div className={styles.columns}>
            <Facts plugin={plugin} />
            <div className={styles.content}>
              {!plugin.official && (
                <div className={clsx(styles.notice, styles.noticeCommunity)}>
                  <Icon name="ph-users-three" />
                  <div>
                    <strong>This plugin is made by someone else.</strong> PinePods checks its entry on this site, but
                    doesn&apos;t audit its code. Install it if you trust its author. You can cut it off whenever you
                    want: open <strong>Settings → Plugins</strong> in PinePods and choose <strong>Revoke</strong> next
                    to it, then stop its container.
                  </div>
                </div>
              )}

              {shots.length > 0 && (
                <section aria-label="Screenshots">
                  <Gallery shots={shots} />
                </section>
              )}

              <section>
                <h2>About</h2>
                <Readme tree={plugin.readme} />
              </section>

              <section>
                <h2>What it can do</h2>
                <p>
                  It asks for {plugin.scopes.length === 1 ? 'this permission' : 'these permissions'}. Its token opens
                  nothing else in PinePods, and works only for the account that created it.{' '}
                  <Link to={`${docs}tokens`}>More about tokens</Link>
                </p>
                <ul className={styles.scopes}>
                  {plugin.scopes.map((scope) => (
                    <li key={scope}>
                      <Icon name={SCOPES[scope].icon} />
                      <div>
                        <h3>{SCOPES[scope].label}</h3>
                        <p>{SCOPES[scope].text}</p>
                        <p className={styles.reason}>
                          <span>Why, says the author:</span> {plugin.scope_reasons[scope]}
                        </p>
                      </div>
                    </li>
                  ))}
                </ul>
              </section>

              <section>
                <h2>What it connects to</h2>
                <p>{plugin.network}</p>
                {plugin.access.length > 0 && (
                  <>
                    <p>On the computer it runs on, it also gets:</p>
                    <ul>
                      {plugin.access.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  </>
                )}
              </section>

              <section>
                <h2 id="install" className={styles.anchor}>
                  Install
                </h2>
                <p>
                  You need <a href="https://docs.docker.com/compose/">Docker Compose</a> on a computer that can reach
                  your PinePods.
                </p>
                <Install plugin={plugin} />
              </section>
            </div>
          </div>
        </div>
      </main>
    </Layout>
  );
}
