import express from "express";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const app = express();
const port = Number(process.env.PORT || 8765);
const host = process.env.HOST || "0.0.0.0";

const demoUsers = [
  { account: "T2024001", phone: "13800001001" },
  { account: "S2024001", phone: "13800002001" },
  { account: "S2024002", phone: "13800003001" },
  { account: "S2024003", phone: "13800004001" },
  { account: "S2024004", phone: "13800004004" }
];

const codeStore = new Map();

app.use(express.json());
app.use(express.static(__dirname));

app.post("/api/send-code", (req, res) => {
  const account = String(req.body.account || "").trim();
  const phone = String(req.body.phone || "").trim();

  if (!account || !phone) {
    return res.status(400).json({ ok: false, message: "请输入账号和手机号" });
  }

  const user = demoUsers.find((item) => item.account === account);
  if (!user || user.phone !== phone) {
    return res.status(400).json({ ok: false, message: "账号与绑定手机号不匹配" });
  }

  const code = String(Math.floor(100000 + Math.random() * 900000));
  codeStore.set(account, {
    phone,
    code,
    expiresAt: Date.now() + 5 * 60 * 1000
  });

  return res.json({
    ok: true,
    message: "验证码已生成（演示模式）",
    devCode: code
  });
});

app.post("/api/verify-code", (req, res) => {
  const account = String(req.body.account || "").trim();
  const phone = String(req.body.phone || "").trim();
  const code = String(req.body.code || "").trim();
  const record = codeStore.get(account);

  if (!record || record.phone !== phone) {
    return res.status(400).json({ ok: false, message: "请先发送验证码" });
  }
  if (record.expiresAt < Date.now()) {
    codeStore.delete(account);
    return res.status(400).json({ ok: false, message: "验证码已过期" });
  }
  if (record.code !== code) {
    return res.status(400).json({ ok: false, message: "验证码不正确" });
  }

  codeStore.delete(account);
  return res.json({ ok: true, message: "验证码校验通过" });
});

app.listen(port, host, () => {
  console.log(`AI 教务管理系统已启动：http://127.0.0.1:${port}/`);
  console.log(`局域网访问：请使用本机 IP + 端口，例如 http://你的电脑IP:${port}/`);
});
