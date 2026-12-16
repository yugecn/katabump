# Changelog

## 2026-12-16
- 适配 GitHub Actions 的 Ubuntu 26.04 镜像：安装依赖前先移除返回 403 的微软 apt 源；`playwright install-deps` 失败时只警告不中断；镜像缺少 Google Chrome 时自动安装，并输出 Chrome 版本。
- README / README_EN 增加了运行环境说明。
