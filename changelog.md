# Changelog

## 2026-12-22
- `HTTP_PROXY` 也接受 `socks5://` / `socks5h://` 链接，自动按同端口的 HTTP 代理使用（带用户名密码），用于走住宅 IP 通过登录页 Turnstile。
- 工作流在本机用 `local_proxy.js`（Node 自带模块，无需依赖）起免认证转发（127.0.0.1:18080）再交给 Chrome，避免 Chrome 代理认证报 `ERR_INVALID_AUTH_CREDENTIALS`；日志会打印住宅出口 IP。

## 2026-12-16（3）
- 模拟人类操作：登录时逐字输入，点击前鼠标平滑移动并随机停顿；进入控制台、服务器页面后先随机滚动和悬停，再点击 See / Renew。Turnstile 验证的点击方式不变。

## 2026-12-16（2）
- 执行时间不再固定：每小时检查一次，续期成功后在成功当天（北京时间）后第 4 天随机时刻执行；未到时间按页面日期安排，失败 1~3 小时后重试。
- 新增 `schedule_next.js`，计划保存在 `renew-state` 分支。
- 手动运行新增“忽略计划时间”选项。

## 2026-12-16
- 适配 GitHub Actions 的 Ubuntu 26.04 镜像：安装依赖前先移除返回 403 的微软 apt 源；`playwright install-deps` 失败时只警告不中断；镜像缺少 Google Chrome 时自动安装，并输出 Chrome 版本。
- README / README_EN 增加了运行环境说明。
