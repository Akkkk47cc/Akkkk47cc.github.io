'use strict';

// 预览时每隔 500ms 检查文件，避免 macOS/受限环境中原生监听报 EMFILE。
// 可通过环境变量覆盖；只影响预览，不影响正式构建或 CI。
if (['server', 's'].includes(hexo.env.cmd) || hexo.env.args.watch || hexo.env.args.w) {
  process.env.CHOKIDAR_USEPOLLING ??= 'true';
  process.env.CHOKIDAR_INTERVAL ??= '500';
}
