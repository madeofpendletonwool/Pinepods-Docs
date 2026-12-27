import React from 'react';
import CodeBlock from '@theme/CodeBlock';
import styles from './styles.module.css';

// Draws the tree made by src/plugin-store/readme.js. A node that isn't listed draws nothing, and
// text is only ever passed as text.
function Node({ node }) {
  const inside = node.c && <Nodes nodes={node.c} />;
  switch (node.t) {
    case 'text':
      return node.v;
    case 'p':
      return <p>{inside}</p>;
    case 'h': {
      // The page has an h1 and an h2 above the README.
      const Heading = `h${Math.min(6, Math.max(3, node.level + 1))}`;
      return <Heading>{inside}</Heading>;
    }
    case 'em':
      return <em>{inside}</em>;
    case 'strong':
      return <strong>{inside}</strong>;
    case 'del':
      return <del>{inside}</del>;
    case 'code':
      return <code>{node.v}</code>;
    case 'pre':
      return <CodeBlock language={node.lang}>{node.v}</CodeBlock>;
    case 'quote':
      return <blockquote>{inside}</blockquote>;
    case 'br':
      return <br />;
    case 'hr':
      return <hr />;
    case 'ul':
      return <ul>{inside}</ul>;
    case 'ol':
      return <ol start={node.start}>{inside}</ol>;
    case 'li':
      return (
        <li className={node.checked === undefined ? undefined : styles.task}>
          {node.checked !== undefined && (
            <input type="checkbox" checked={node.checked} disabled readOnly aria-label={node.checked ? 'Done' : 'Not done'} />
          )}
          {inside}
        </li>
      );
    case 'table':
      return (
        <div className={styles.tableWrap} tabIndex={0} role="region" aria-label="Table">
          <table>
            <thead>
              <Row cells={node.rows[0]} align={node.align} Cell="th" />
            </thead>
            <tbody>
              {node.rows.slice(1).map((cells, i) => (
                <Row key={i} cells={cells} align={node.align} Cell="td" />
              ))}
            </tbody>
          </table>
        </div>
      );
    case 'a':
      return /^https?:\/\//.test(node.href) ? (
        <a href={node.href} rel="nofollow noopener">
          {inside}
        </a>
      ) : (
        inside
      );
    default:
      return null;
  }
}

function Row({ cells, align, Cell }) {
  return (
    <tr>
      {cells.map((nodes, i) => (
        <Cell key={i} style={align[i] ? { textAlign: align[i] } : undefined}>
          <Nodes nodes={nodes} />
        </Cell>
      ))}
    </tr>
  );
}

function Nodes({ nodes }) {
  return nodes.map((node, i) => <Node key={i} node={node} />);
}

export default function Readme({ tree }) {
  return (
    <div className={styles.readme}>
      <Nodes nodes={tree} />
    </div>
  );
}
