const fs = require('node:fs/promises');
const path = require('node:path');
const { AndroidConfig, IOSConfig, withAndroidManifest, withDangerousMod, withXcodeProject } = require('expo/config-plugins');
const { generateImageAsync } = require('@expo/image-utils');

const defaultIcon = { name: 'JournalIconDefault', resource: 'ic_launcher' };
// Preserve launcher component names across upgrades, including when an alternate is active.
const alternateIcons = Object.entries({
  Pink: 'coral-pebble',
  Blue: 'sky-pebble',
  Purple: 'lilac-pebble',
  Teal: 'mint-pebble',
  Gold: 'butter-pebble',
}).map(([key, artwork]) => ({
  name: 'JournalIcon' + key,
  file: artwork + '.png',
  resource: 'journal_icon_' + key.toLowerCase(),
}));
// Retired selections resolve to the default artwork without removing an enabled launcher alias.
const retiredIcons = ['Frost', 'Porcelain', 'Slate', 'Pearl', 'Orange', 'Green', 'Cloud', 'Dusk', 'Forest'].map((key) => ({
  name: 'JournalIcon' + key,
  file: 'lifted-pebble.png',
  resource: defaultIcon.resource,
}));
const aliasName = (name) => '${applicationId}.' + name;

async function writeIosIcons(projectRoot) {
  const sourceRoot = IOSConfig.Paths.getSourceRoot(projectRoot);
  for (const { name, file } of [...alternateIcons, ...retiredIcons]) {
    const catalog = path.join(sourceRoot, 'Images.xcassets', name + '.appiconset');
    await fs.mkdir(catalog, { recursive: true });
    await fs.copyFile(path.join(projectRoot, 'assets/app-icons', file), path.join(catalog, file));
    const contents = {
      images: [{ filename: file, idiom: 'universal', platform: 'ios', size: '1024x1024' }],
      info: { author: 'xcode', version: 1 },
    };
    await fs.writeFile(path.join(catalog, 'Contents.json'), JSON.stringify(contents, null, 2) + '\n');
  }
}

async function writeAndroidIcons(projectRoot, platformProjectRoot) {
  const resources = path.join(platformProjectRoot, 'app/src/main/res');
  const bitmapDirectory = path.join(resources, 'mipmap-nodpi');
  const adaptiveDirectory = path.join(resources, 'mipmap-anydpi-v26');
  await Promise.all([bitmapDirectory, adaptiveDirectory].map((directory) => fs.mkdir(directory, { recursive: true })));
  for (const { file, resource } of alternateIcons) {
    const { source } = await generateImageAsync({ projectRoot, cacheType: 'journal-app-icons' }, {
      src: path.join(projectRoot, 'assets/app-icons', file),
      name: file,
      width: 432,
      height: 432,
      borderRadius: 108,
    });
    await fs.writeFile(path.join(bitmapDirectory, resource + '.png'), source);
    const basename = path.basename(file, '.png');
    await Promise.all(['background', 'foreground'].map((layer) => fs.copyFile(
      path.join(projectRoot, 'assets/app-icons/android', basename + '-' + layer + '.png'),
      path.join(bitmapDirectory, resource + '_' + layer + '.png'),
    )));
    await fs.writeFile(path.join(adaptiveDirectory, resource + '.xml'), [
      '<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">',
      `  <background android:drawable="@mipmap/${resource}_background" />`,
      `  <foreground android:drawable="@mipmap/${resource}_foreground" />`,
      `  <monochrome android:drawable="@mipmap/${resource}_foreground" />`,
      '</adaptive-icon>',
      '',
    ].join('\n'));
  }
}

function withJournalAppIcons(config) {
  config = withDangerousMod(config, ['ios', async (config) => {
    await writeIosIcons(config.modRequest.projectRoot);
    return config;
  }]);
  config = withXcodeProject(config, (config) => {
    const project = config.modResults;
    const { target } = IOSConfig.XcodeUtils.getApplicationNativeTarget({ project, projectName: config.modRequest.projectName });
    const configurations = IOSConfig.XcodeUtils.getBuildConfigurationsForListId(project, target.buildConfigurationList);
    const names = [...alternateIcons, ...retiredIcons].map(({ name }) => name).join(' ');
    for (const [, { buildSettings }] of configurations) {
      buildSettings.ASSETCATALOG_COMPILER_ALTERNATE_APPICON_NAMES = `"${names}"`;
    }
    return config;
  });
  config = withDangerousMod(config, ['android', async (config) => {
    await writeAndroidIcons(config.modRequest.projectRoot, config.modRequest.platformProjectRoot);
    return config;
  }]);
  return withAndroidManifest(config, (config) => {
    const application = AndroidConfig.Manifest.getMainApplicationOrThrow(config.modResults);
    const activity = AndroidConfig.Manifest.getMainActivityOrThrow(config.modResults);
    activity['intent-filter'] = activity['intent-filter']?.filter((filter) => !(
      filter.action?.some(({ $ }) => $['android:name'] === 'android.intent.action.MAIN') &&
      filter.category?.some(({ $ }) => $['android:name'] === 'android.intent.category.LAUNCHER')
    ));

    const aliases = [defaultIcon, ...alternateIcons, ...retiredIcons].map(({ name, resource }) => ({
      $: {
        'android:name': aliasName(name),
        'android:targetActivity': activity.$['android:name'],
        'android:exported': 'true',
        'android:enabled': name === defaultIcon.name ? 'true' : 'false',
        'android:icon': '@mipmap/' + resource,
      },
      'intent-filter': [{
        action: [{ $: { 'android:name': 'android.intent.action.MAIN' } }],
        category: [{ $: { 'android:name': 'android.intent.category.LAUNCHER' } }],
      }],
    }));
    const iconAliasNames = new Set(aliases.map(({ $ }) => $['android:name']));
    const otherAliases = (application['activity-alias'] ?? []).filter(({ $ }) => !iconAliasNames.has($['android:name']));
    application['activity-alias'] = [...otherAliases, ...aliases];
    return config;
  });
}

module.exports = withJournalAppIcons;
