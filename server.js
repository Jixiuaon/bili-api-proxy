const http = require("http");

const PORT = process.env.PORT || 3000;

const server = http.createServer(async (req, res) => {
  // 允许网页跨域访问
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  res.setHeader("Content-Type", "application/json; charset=utf-8");

  if (req.method === "OPTIONS") {
    res.writeHead(204);
    return res.end();
  }

  const url = new URL(req.url, `http://localhost:${PORT}`);

  // 健康检查
  if (url.pathname === "/") {
    res.end(JSON.stringify({
      status: "ok",
      message: "Bilibili API Proxy is running"
    }));
    return;
  }

  // 查询视频
  if (url.pathname === "/api/view") {
    const bvid = url.searchParams.get("bvid");

    if (!bvid || !/^BV[a-zA-Z0-9]{10}$/.test(bvid)) {
      res.end(JSON.stringify({
        code: -1,
        message: "BV号格式错误"
      }));
      return;
    }

    try {
      const api =
        "https://api.bilibili.com/x/web-interface/view?bvid=" +
        encodeURIComponent(bvid);

      const response = await fetch(api, {
        headers: {
          "User-Agent": "Mozilla/5.0",
          "Referer": "https://www.bilibili.com/"
        }
      });

      const data = await response.json();

      res.end(JSON.stringify(data));
    } catch (error) {
      res.end(JSON.stringify({
        code: -1,
        message: "请求B站失败：" + error.message
      }));
    }

    return;
  }

  res.end(JSON.stringify({
    code: -1,
    message: "接口不存在"
  }));
});

server.listen(PORT, "0.0.0.0", () => {
  console.log(`Server running on port ${PORT}`);
});
