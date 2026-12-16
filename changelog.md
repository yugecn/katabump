# Changelog

## 2026-12-16（2）
- 执行时间不再固定：每小时检查一次，续期成功后在成功当天（北京时间）后第 4 天随机时刻执行；未到时间按页面日期安排，失败 1~3 小时后重试。
- 新增 `schedule_next.js`，计划保存在 `renew-state` 分支。
- 手动运行新增“忽略计划时间”选项。

## 2026-12-16
- 适配 GitHub Actions 的 Ubuntu 26.04 镜像：安装依赖前先移除返回 403 的微软 apt 源；`playwright install-deps` 失败时只警告不中断；镜像缺少 Google Chrome 时自动安装，并输出 Chrome 版本。
- README / README_EN 增加了运行环境说明。
