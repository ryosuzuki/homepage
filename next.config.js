const webpack = require('webpack')
const withCSS = require('@zeit/next-css')

const debug = process.env.NODE_ENV !== "production"

module.exports = withCSS({
  distDir: process.env.NEXT_DIST_DIR || '.next',
  exportPathMap: function () {
    const ids = [
      'visionclaw',
      'semantic-reality',
      'spatial-life-of-tropes',
      'self-projected-storytelling',
      'cinemaworld',
      'map2video',
      'carvid',
      'editing-reality',
      'tingletouch',
      'humanoidturk',
      'challenges-collaboration',
      'designmemo',
      'programmable-reality',
      'insitutale',
      'mapstory',
      'guided-reality',
      'realitysummary',
      'pantographhaptics',
      'from-following',
      'video2mr',
      'augmented-physics',
      'shape-it',
      'realityeffects',
      'inflatablebots',
      'collagevis',
      'thermopixels',
      'robovisar',
      'augmented-math',
      'realitycanvas',
      'holobots',
      'physica',
      'chameleon-control',
      'teachable-reality',
      'expandable-robots',
      'sketched-reality',
      'realitytalk',
      'hapticbots',
      'realitysketch',
      'pufferbot',
      'roomshift',
      'lift-tiles',
      'shapebots',
      'morphio',
      'dynablock',
      'tabby',
      'reactile',
      'pep',
      'flux-marker',
      'trace-diff',
      'mixed-initiative',
      'refazer',
      'atelier',
      'phd-thesis'
    ]

    let pages = {}
    for (let id of ids) {
      pages[id] = {
        page: '/project',
        query: { id: id }
      }
    }
    return Object.assign({}, pages, {
      '/': { page: '/' },
      '/students': { page: '/students' },
      '/privacy': { page: '/privacy' }
    })
  },
  // The site is published at the domain root. An optional prefix is retained
  // for one-off mirrors, but production previews and ryosuzuki.org must not
  // request bundles from the obsolete /gh-pages path.
  assetPrefix: process.env.NEXT_ASSET_PREFIX || '',
  webpack: (config, options) => {
    config.plugins.push(
      new webpack.ProvidePlugin({
        $: 'jquery',
        jQuery: 'jquery'
      })
    )
    return config
  }

})
