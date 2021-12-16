let mix = require('laravel-mix');

mix.less('src/less/app.less', 'dist/css').sourceMaps(true, 'source-map');

// mix.js('src/app.js', 'dist').setPublicPath('dist');
