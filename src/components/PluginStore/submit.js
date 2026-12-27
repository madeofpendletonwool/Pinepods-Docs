import React from 'react';
import Link from '@docusaurus/Link';
import Admonition from '@theme/Admonition';
import { usePluginData } from '@docusaurus/useGlobalData';

export function PluginDocs({ children }) {
  return <Link to={usePluginData('plugin-store').docs}>{children}</Link>;
}

export function ReleaseNote() {
  const { needs, released } = usePluginData('plugin-store');
  if (released) return null;
  return (
    <Admonition type="info" title={`Plugins need PinePods ${needs}`}>
      It isn&apos;t released yet. You can already build a plugin and add it here.
    </Admonition>
  );
}
