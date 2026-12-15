const { createProxyMiddleware } = require("http-proxy-middleware");

module.exports = function setupProxy(app) {
  app.use(
    "/image",
    createProxyMiddleware({
      target: "http://localhost:1026",
      changeOrigin: true,
    })
  );
};
