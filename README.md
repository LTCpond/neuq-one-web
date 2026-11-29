# NEUQ One 官网

NEUQ One 是面向东北大学秦皇岛分校学生的非官方校园工具。本站以 Vue 3、TypeScript 和 Vite 构建，提供 App 功能预览及 Android 下载。课表、学业与校园服务预览使用站内标注的演示数据。学校账号和教务业务在 App 内处理。

## 官网隐私说明

官网使用 Cloudflare Web Analytics 统计页面访问量和加载性能。统计不使用 Cookie、用户标识或设备指纹追踪访客，与 App 内的学校账号、个人课表、成绩和考试安排无关。[Cloudflare Web Analytics](https://developers.cloudflare.com/web-analytics/about/) · [App 隐私说明](https://github.com/LTCpond/neuq-one#隐私与免责声明)

## 本地开发

使用 Node.js 22 LTS（至少 22.13）及 npm。

```sh
npm ci
npm run dev
```

## 测试和生产构建

```sh
npm run typecheck
npm test
npm run build
npm run preview
```

`npm run build` 执行类型检查和 Vite 生产构建，输出到 `dist/`。构建时通过环境变量或 `.env.local` 设置 `SITE_URL`，其值来自 Azure 中已分配或已验证绑定的官网 HTTPS 根地址。构建用该地址生成 canonical、Open Graph 绝对链接及 `sitemap.xml`，并在 `robots.txt` 登记站点地图。未设置时，本地构建带有 `noindex` 并禁止爬取。社交分享封面沿用官网校园照片和品牌排版。

## Azure Static Web Apps 部署

1. 创建 **Free** 计划的 Static Web App，生产分支使用 `main`。在 Azure 获取**官网资源**的部署令牌，在 `LTCpond/neuq-one-web` 的 GitHub Actions Secrets 中设置 `AZURE_STATIC_WEB_APPS_API_TOKEN`。
2. 若使用自定义域名，先按 Azure 给出的 DNS 记录验证并绑定。将选定的实际官网 HTTPS 根地址填写到 GitHub Actions 仓库变量 `SITE_URL`。仍使用 Azure 默认地址时，填写该资源实际分配的默认地址。切换 canonical 域名后，运行一次部署。
3. 首次正式上线前，确认下一版 App 已发布，两端数据发布成功且线上清单已列出目标版本和三种 ABI。核对 R2 与 GitHub 附件的下载响应、文件大小和 SHA-256，再启用官网部署。若 Azure 创建了同一资源的自动生成部署工作流，使用仓库的 `Deploy website to Azure` 工作流接管生产部署。
4. 推送 `main` 自动运行，也可在 GitHub Actions 中对 `main` 手动触发。工作流依次安装锁定依赖、跑测试、做类型检查与生产构建，再通过 Azure 官方 Action 上传 `dist/`。部署任务串行运行，并在上传前再次核对 `main`。
5. 部署后，分别访问 Azure 默认域名和已绑定的自定义域名，验证首页、锚点、静态资源、下载入口与响应头，并核对 canonical 指向配置的地址。

官网的部署令牌与 Data 仓库静态资源应用的令牌各自对应独立资源。App 签名、R2 凭据及 App 到 Data 的触发令牌继续由原仓库维护。[Azure 构建配置](https://learn.microsoft.com/azure/static-web-apps/build-configuration) · [Azure 自定义域名](https://learn.microsoft.com/azure/static-web-apps/custom-domain)

`public/staticwebapp.config.json` 随构建复制到部署根目录。HTML、favicon、社交封面和站点地图响应要求重新验证。Vite 输出到 `/assets/` 的带哈希资源可缓存一年。两个域名使用同一套静态资源路径与站内锚点。

## 版本与下载

官网在首屏挂载后，通过浏览器读取 NEUQ One Data 发布的 Cloudflare Pages 清单。此端点公开响应 `Access-Control-Allow-Origin: *`，请求不携带凭据。App 所用的 Azure 数据镜像当前缺少跨域响应头。官网的版本检查使用 4 秒超时，浏览器本地缓存 5 分钟内直接使用。刷新失败时可继续使用 7 天内已校验的缓存。没有可用版本信息时，用户可前往 GitHub Releases。[线上版本清单](https://neuq-one-assets.pages.dev/assets/app/latest.json) · [Data 清单生成](https://github.com/LTCpond/neuq-one-data/blob/main/scripts/build-assets.mjs)

正式版优先展示，公测版单独列出。清单提供的 APK 优先使用 `download.neuq.one`，并显示清单提供的 GitHub 备用链接。下载使用浏览器原生链接。历史版本缺少 `downloads` 时，用户可从该版本的 GitHub 发布页选择附件。包大小、SHA-256 和日期有有效字段时才显示，日期按北京时间显示。现有 Data 生成器尚未输出日期字段。

1. App 维护者在目标提交准备版本、发布渠道和更新日志，并推送匹配的版本标签。App 工作流构建并验签三种架构的 APK，上传且核验 R2 对象，再将 APK 和 `apk-downloads.json` 发布到 GitHub Release。
2. App 发布工作流触发 Data 的 **Deploy static assets**。Data 挑选最新正式版和公测版，校验下载元数据与 GitHub 附件，并将清单部署到 Cloudflare Pages 和 Azure。
3. 官网在缓存重新验证后显示清单的新版本和附件。每次打开或刷新网站都会读取或重新验证缓存。此流程无需为 App 版本单独修改或部署官网。[App 发布说明](https://github.com/LTCpond/neuq-one/blob/main/docs/deployment.md) · [Data 静态发布说明](https://github.com/LTCpond/neuq-one-data/blob/main/docs/static-assets.md)
