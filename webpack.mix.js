const mix = require('laravel-mix');

mix.setPublicPath('dist')
  .options({ processCssUrls: false })
  .less('src/less/app.less', 'css/app.css')
  .js('src/app.js', 'js/backroads.js')
  .disableNotifications();
