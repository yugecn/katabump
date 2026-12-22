// 本机免认证 HTTP 代理（127.0.0.1:18080），把请求转给带用户名密码的上游 HTTP 代理。
// 上游取自 UPSTREAM_PROXY（http:// 或 socks5(h)://user:pass@host:port；住宅 SOCKS5 同端口也接受 HTTP）。
// Chrome 只连本机这个代理，避免 Chrome 自己做代理认证失败（ERR_INVALID_AUTH_CREDENTIALS）。
const http = require('http');
const net = require('net');

const up = new URL(String(process.env.UPSTREAM_PROXY || '').trim().replace(/^socks5h?:\/\//i, 'http://'));
const UP_HOST = up.hostname;
const UP_PORT = Number(up.port) || 80;
const AUTH = up.username
    ? 'Basic ' + Buffer.from(decodeURIComponent(up.username) + ':' + decodeURIComponent(up.password || '')).toString('base64')
    : null;
const PORT = Number(process.env.LOCAL_PROXY_PORT || 18080);

const server = http.createServer((req, res) => {
    // 普通 HTTP 请求：原样转给上游并附上认证头
    const headers = Object.assign({}, req.headers);
    if (AUTH) headers['proxy-authorization'] = AUTH;
    const fwd = http.request({ host: UP_HOST, port: UP_PORT, method: req.method, path: req.url, headers }, (r) => {
        res.writeHead(r.statusCode, r.headers);
        r.pipe(res);
    });
    fwd.on('error', () => { try { res.writeHead(502); res.end(); } catch (e) {} });
    req.pipe(fwd);
});

server.on('connect', (req, client, head) => {
    // HTTPS：向上游发 CONNECT（带认证），成功后双向转发
    const s = net.connect(UP_PORT, UP_HOST, () => {
        let h = `CONNECT ${req.url} HTTP/1.1\r\nHost: ${req.url}\r\n`;
        if (AUTH) h += `Proxy-Authorization: ${AUTH}\r\n`;
        s.write(h + '\r\n');
    });
    let buf = Buffer.alloc(0);
    const onData = (d) => {
        buf = Buffer.concat([buf, d]);
        const i = buf.indexOf('\r\n\r\n');
        if (i < 0) return;
        s.removeListener('data', onData);
        const status = buf.slice(0, i).toString().split(' ')[1];
        if (status !== '200') { client.end('HTTP/1.1 502 Bad Gateway\r\n\r\n'); s.destroy(); return; }
        client.write('HTTP/1.1 200 Connection Established\r\n\r\n');
        const rest = buf.slice(i + 4);
        if (rest.length) client.write(rest);
        if (head && head.length) s.write(head);
        s.pipe(client); client.pipe(s);
    };
    s.on('data', onData);
    s.on('error', () => client.destroy());
    client.on('error', () => s.destroy());
});

server.listen(PORT, '127.0.0.1', () => console.log(`[本地代理] 127.0.0.1:${PORT} -> ${UP_HOST}:${UP_PORT}`));
