/**
 * Creating a sidebar enables you to:
 - create an ordered group of docs
 - render a sidebar for each doc of that group
 - provide next/previous navigation

 The sidebars can be generated from the filesystem, or explicitly defined here.

 Create as many sidebars as you want.
 */

module.exports = {
  tutorialSidebar: [
    'intro',
    'choosing-a-setup',
    {
      type: 'category',
      label: 'Tutorial - Basics',
      items: [
        'tutorial-basics/clients',
        'tutorial-basics/sign-in-homescreen',
        'tutorial-basics/browsing-podcasts',
        'tutorial-basics/settings',
        'tutorial-basics/environment-variables',
        'tutorial-basics/adding-an-api-key',
        'tutorial-basics/Theming',
        'tutorial-basics/PlaybackSettings',
        'tutorial-basics/account-settings',
        'tutorial-basics/user-management',
        'tutorial-basics/UserSelfService',
        'tutorial-basics/CustomFeeds',
        'tutorial-basics/Importing-Exporting',
        'tutorial-basics/Backup-Restore',
        'tutorial-basics/display-settings',
        'tutorial-basics/SettingUpMFA',
      ],
    },
    {
      type: 'category',
      label: 'Extras',
      items: [
        'tutorial-extras/gpodder-sync',
        'tutorial-extras/RSSFeeds',
        'tutorial-extras/SettingUpNotifications',
        'tutorial-extras/PasswordResets',
        'tutorial-extras/OIDC-setup',
        'tutorial-extras/podpeopledb',
      ],
    },
    {
      type: 'category',
      label: 'Features',
      items: [
        'Features/PodcastOptions',
        'Features/smart-playlists',
        'Features/Queue',
        'Features/ListeningProgress',
        'Features/RemoteDevices',
        'Features/Collections',
        'Features/Downloads',
        'Features/DownloadNaming',
        'Features/AutoDownload',
        'Features/NewPodcastDefaults',
        'Features/Video',
        'Features/YouTube',
        'Features/LocalPodcasts',
        'Features/Favorites',
        'Features/ListeningNotes',
        'Features/Clips',
        'Features/SharedLinks',
        'Features/Statistics',
        'Features/CustomThemes',
        'Features/feed-updates',
        'Features/Search',
        'Features/Chapters',
        'Features/Transcript',
        'Features/Person',
        'Features/Funding',
      ],
    },
    {
      type: 'category',
      label: 'AI Features',
      items: [
        'AI/Overview',
        'AI/Setup',
        'AI/Transcription',
        'AI/AdDetection',
        'AI/AskYourLibrary',
      ],
    },
    {
      type: 'category',
      label: 'Mobile',
      items: [
        'Mobile/SettingUpMobileApp',
        'Mobile/ServerConnection',
        'Mobile/CarPlay',
        'Mobile/AndroidAuto',
        'Mobile/AndroidWidget',
        'Mobile/SleepTimer',
        'Mobile/OfflineQueue',
      ],
    },
    {
      type: 'category',
      label: 'Firewood',
      items: [
        'Firewood CLI/LoginPinepodsFirewood',
        'Firewood CLI/UsingPinepodsFirewood',
        'Firewood CLI/Beaming',
      ],
    },
    {
      type: 'category',
      label: 'API',
      items: [
        'API/api_intro',
        { type: 'link', label: 'API Reference (interactive)', href: '/docs/API/reference/' },
        'API/database_queries',
        'API/search_api',
      ],
    },
    {
      type: 'category',
      label: 'Plugins',
      items: [
        'plugins/index',
        'plugins/tokens',
        'plugins/devices',
        'plugins/playback',
        'plugins/next',
        'plugins/interface',
      ],
    },
    {
      type: 'category',
      label: 'Troubleshooting',
      items: [
        'Troubleshooting/CollationVersionMismatchFix',
        'Troubleshooting/PostgresMajorUpgrade',
        'Troubleshooting/PostgreSQL-18-Docker-Issue',
      ],
    },
    {
      type: 'category',
      label: 'Developing',
      items: [
        'Developing/Developing',
        'Developing/Container-Fundamentals',
        'Developing/Versioning',
      ],
    },
  ],
};
