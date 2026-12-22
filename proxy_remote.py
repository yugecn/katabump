#!/usr/bin/env python3
# 把 HTTP_PROXY（http:// 或 socks5(h)://user:pass@host:port）转成 pproxy 的远端写法
import os
import urllib.parse as u

x = u.urlsplit(os.getenv("HTTP_PROXY", "").strip())
scheme = "socks5" if x.scheme.startswith("socks") else "http"
auth = ""
if x.username:
    auth = "#" + u.unquote(x.username) + ":" + u.unquote(x.password or "")
print(f"{scheme}://{x.hostname}:{x.port}{auth}")
