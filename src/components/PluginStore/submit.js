import React from 'react';
import Link from '@docusaurus/Link';
import { usePluginData } from '@docusaurus/useGlobalData';

export function PluginDocs({ children }) {
  return <Link to={usePluginData('plugin-store').docs}>{children}</Link>;
}
