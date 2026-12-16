// 根据本次续期结果计算下一次执行时间，写入 state/next_run_at
// - 续期成功：成功当天（北京时间）之后第 4 天，当天随机时刻
// - 还没到时间：页面给出的可续期日期（UTC）当天随机时刻；日期已到或解析失败则 1~3 小时后重试
// - 失败 / 没有结果：1~3 小时后重试
// - 没找到 Renew 按钮：6~12 小时后再看
const fs = require('fs');
const path = require('path');

const SUCCESS_DELAY_DAYS = Number(process.env.SUCCESS_DELAY_DAYS || 4);
const BJ_OFFSET = 8 * 3600 * 1000;
const DAY = 86400 * 1000;
const HOUR = 3600 * 1000;
const rand = (min, max) => min + Math.floor(Math.random() * (max - min));

const now = Date.now();
let result = { status: 'fail' };
try { result = JSON.parse(fs.readFileSync('renew_result.json', 'utf8')); } catch (e) { }

const MONTHS = ['january', 'february', 'march', 'april', 'may', 'june', 'july', 'august', 'september', 'october', 'november', 'december'];
function parseAvailableDay(str) {
    // 形如 "17 December" / "December 17" / "17 December 2026"
    if (!str) return null;
    const s = str.toLowerCase();
    const mi = MONTHS.findIndex(m => s.includes(m) || s.includes(m.slice(0, 3)));
    const d = s.match(/\b(\d{1,2})\b/);
    if (mi < 0 || !d) return null;
    const y = s.match(/\b(20\d{2})\b/);
    const nowD = new Date(now);
    let year = y ? Number(y[1]) : nowD.getUTCFullYear();
    let t = Date.UTC(year, mi, Number(d[1]));
    if (!y && t < now - 180 * DAY) t = Date.UTC(year + 1, mi, Number(d[1]));
    return t; // UTC 当天 00:00
}

let next;
let reason;
switch (result.status) {
    case 'success': {
        const bjDayStart = Math.floor((now + BJ_OFFSET) / DAY) * DAY - BJ_OFFSET; // 北京时间今天 00:00 (UTC 时间戳)
        next = bjDayStart + SUCCESS_DELAY_DAYS * DAY + rand(0, DAY);
        reason = `续期成功，第 ${SUCCESS_DELAY_DAYS} 天随机时间`;
        break;
    }
    case 'not_yet': {
        const day = parseAvailableDay(result.next);
        if (day && day + DAY > now + HOUR) {
            next = Math.max(day + rand(0, DAY), now + HOUR);
            reason = `还没到时间，按页面日期 ${result.next} 随机时间`;
        } else {
            next = now + rand(HOUR, 3 * HOUR);
            reason = `还没到时间（日期 ${result.next || '未知'}），稍后重试`;
        }
        break;
    }
    case 'none':
        next = now + rand(6 * HOUR, 12 * HOUR);
        reason = '未找到 Renew 按钮，稍后再看';
        break;
    default:
        next = now + rand(HOUR, 3 * HOUR);
        reason = '续期失败，稍后重试';
}

const dir = process.argv[2] || 'state';
fs.mkdirSync(dir, { recursive: true });
fs.writeFileSync(path.join(dir, 'next_run_at'), String(Math.floor(next / 1000)) + '\n');
const bj = new Date(next + BJ_OFFSET).toISOString().replace('T', ' ').slice(0, 19);
fs.writeFileSync(path.join(dir, 'README.md'),
    `# 续期计划\n\n- 上次结果: ${result.status}${result.next ? ' (' + result.next + ')' : ''}\n- 原因: ${reason}\n- 下次执行: ${new Date(next).toISOString()} (北京时间 ${bj})\n`);
console.log(`[计划] ${reason} -> ${new Date(next).toISOString()} (北京时间 ${bj})`);
