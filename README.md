# 光影行囊 LensRoam

光影行囊是本地优先的旅行摄影 PWA。它提供国家资料、机位和行程管理、按目的地时区计算的光线时刻、离线指读卡、账本与行前清单。

## 运行和验证

```powershell
npm install
npm run dev
npx tsc --noEmit
npm run test
npm run build
```

在 HTTPS 或 localhost 上打开生产版，等待应用资源缓存完成后，即可断网重新打开。旅行数据保存在当前浏览器的 IndexedDB。浏览器权限和设备语音包决定语音输入、朗读及防息屏的可用性。

## 可选联网服务

- 在「工具 → 设置」保存 OpenAI 兼容服务的 Base URL（例如部署商提供的 `/v1`）、API Key 和模型。用「测试 AI 连接」检查浏览器跨域配置。AI 补充攻略写入对应国家，官方资料、个人笔记和城市列表继续保留。
- 在自己的 Supabase 项目 SQL Editor 执行应用中可复制的建表 SQL。填入项目 URL 和 Anon Key 或 Publishable Key，生成并跨设备复用同步空间 ID。上传会替换该空间的云端快照。拉取依据稳定记录标识和修改时间合并，只有当前设备执行的删除需要在其他设备另行处理。空间 ID 具备访问快照的权限，请当作口令保管。
- 说明文档中的官方查询入口和机位地图需联网打开。签证、空域、门票和开放时间请在出发前复核。

光线公式参考 [NOAA](https://www.gml.noaa.gov/grad/solcalc/solareqns.PDF)。首页照片为 [Angkor Wat at sunrise](https://commons.wikimedia.org/wiki/File:Angkor_Wat_at_sunrise.jpg)，作者 Jackerhack，许可为 [CC BY-SA 2.5](https://creativecommons.org/licenses/by-sa/2.5/)。页面按版面裁切显示，原图文件保持原样。
