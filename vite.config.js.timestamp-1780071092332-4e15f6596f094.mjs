// vite.config.js
import { defineConfig } from "file:///C:/Users/juan.arenas1/Desktop/Metri-K/Metri-K-app/node_modules/.pnpm/vite@5.4.21/node_modules/vite/dist/node/index.js";
import react from "file:///C:/Users/juan.arenas1/Desktop/Metri-K/Metri-K-app/node_modules/.pnpm/@vitejs+plugin-react@4.7.0_vite@5.4.21/node_modules/@vitejs/plugin-react/dist/index.js";
var vite_config_default = defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      "/revistas": {
        target: "http://127.0.0.1:8002",
        changeOrigin: true,
        bypass(req) {
          if (req.headers.accept?.includes("text/html")) return "/index.html";
        }
      },
      "/tipos": { target: "http://127.0.0.1:8002", changeOrigin: true },
      "/frecuencias": { target: "http://127.0.0.1:8002", changeOrigin: true },
      "/paises": { target: "http://127.0.0.1:8002", changeOrigin: true },
      "/cuartiles": { target: "http://127.0.0.1:8002", changeOrigin: true },
      "/editoriales": { target: "http://127.0.0.1:8002", changeOrigin: true },
      "/qs-broad": { target: "http://127.0.0.1:8002", changeOrigin: true },
      "/qs-subject": { target: "http://127.0.0.1:8002", changeOrigin: true },
      "/asjc": { target: "http://127.0.0.1:8002", changeOrigin: true }
    }
  }
});
export {
  vite_config_default as default
};
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsidml0ZS5jb25maWcuanMiXSwKICAic291cmNlc0NvbnRlbnQiOiBbImNvbnN0IF9fdml0ZV9pbmplY3RlZF9vcmlnaW5hbF9kaXJuYW1lID0gXCJDOlxcXFxVc2Vyc1xcXFxqdWFuLmFyZW5hczFcXFxcRGVza3RvcFxcXFxNZXRyaS1LXFxcXE1ldHJpLUstYXBwXCI7Y29uc3QgX192aXRlX2luamVjdGVkX29yaWdpbmFsX2ZpbGVuYW1lID0gXCJDOlxcXFxVc2Vyc1xcXFxqdWFuLmFyZW5hczFcXFxcRGVza3RvcFxcXFxNZXRyaS1LXFxcXE1ldHJpLUstYXBwXFxcXHZpdGUuY29uZmlnLmpzXCI7Y29uc3QgX192aXRlX2luamVjdGVkX29yaWdpbmFsX2ltcG9ydF9tZXRhX3VybCA9IFwiZmlsZTovLy9DOi9Vc2Vycy9qdWFuLmFyZW5hczEvRGVza3RvcC9NZXRyaS1LL01ldHJpLUstYXBwL3ZpdGUuY29uZmlnLmpzXCI7aW1wb3J0IHsgZGVmaW5lQ29uZmlnIH0gZnJvbSAndml0ZSdcclxuaW1wb3J0IHJlYWN0IGZyb20gJ0B2aXRlanMvcGx1Z2luLXJlYWN0J1xyXG5cclxuZXhwb3J0IGRlZmF1bHQgZGVmaW5lQ29uZmlnKHtcclxuICBwbHVnaW5zOiBbcmVhY3QoKV0sXHJcbiAgc2VydmVyOiB7XHJcbiAgICBwcm94eToge1xyXG4gICAgICAnL3JldmlzdGFzJzoge1xyXG4gICAgICAgIHRhcmdldDogJ2h0dHA6Ly8xMjcuMC4wLjE6ODAwMicsXHJcbiAgICAgICAgY2hhbmdlT3JpZ2luOiB0cnVlLFxyXG4gICAgICAgIGJ5cGFzcyhyZXEpIHtcclxuICAgICAgICAgIGlmIChyZXEuaGVhZGVycy5hY2NlcHQ/LmluY2x1ZGVzKCd0ZXh0L2h0bWwnKSkgcmV0dXJuICcvaW5kZXguaHRtbCc7XHJcbiAgICAgICAgfSxcclxuICAgICAgfSxcclxuICAgICAgJy90aXBvcyc6ICAgICAgIHsgdGFyZ2V0OiAnaHR0cDovLzEyNy4wLjAuMTo4MDAyJywgY2hhbmdlT3JpZ2luOiB0cnVlIH0sXHJcbiAgICAgICcvZnJlY3VlbmNpYXMnOiB7IHRhcmdldDogJ2h0dHA6Ly8xMjcuMC4wLjE6ODAwMicsIGNoYW5nZU9yaWdpbjogdHJ1ZSB9LFxyXG4gICAgICAnL3BhaXNlcyc6ICAgICAgeyB0YXJnZXQ6ICdodHRwOi8vMTI3LjAuMC4xOjgwMDInLCBjaGFuZ2VPcmlnaW46IHRydWUgfSxcclxuICAgICAgJy9jdWFydGlsZXMnOiAgIHsgdGFyZ2V0OiAnaHR0cDovLzEyNy4wLjAuMTo4MDAyJywgY2hhbmdlT3JpZ2luOiB0cnVlIH0sXHJcbiAgICAgICcvZWRpdG9yaWFsZXMnOiB7IHRhcmdldDogJ2h0dHA6Ly8xMjcuMC4wLjE6ODAwMicsIGNoYW5nZU9yaWdpbjogdHJ1ZSB9LFxyXG4gICAgICAnL3FzLWJyb2FkJzogICAgeyB0YXJnZXQ6ICdodHRwOi8vMTI3LjAuMC4xOjgwMDInLCBjaGFuZ2VPcmlnaW46IHRydWUgfSxcclxuICAgICAgJy9xcy1zdWJqZWN0JzogIHsgdGFyZ2V0OiAnaHR0cDovLzEyNy4wLjAuMTo4MDAyJywgY2hhbmdlT3JpZ2luOiB0cnVlIH0sXHJcbiAgICAgICcvYXNqYyc6ICAgICAgICB7IHRhcmdldDogJ2h0dHA6Ly8xMjcuMC4wLjE6ODAwMicsIGNoYW5nZU9yaWdpbjogdHJ1ZSB9LFxyXG4gICAgfSxcclxuICB9LFxyXG59KSJdLAogICJtYXBwaW5ncyI6ICI7QUFBaVYsU0FBUyxvQkFBb0I7QUFDOVcsT0FBTyxXQUFXO0FBRWxCLElBQU8sc0JBQVEsYUFBYTtBQUFBLEVBQzFCLFNBQVMsQ0FBQyxNQUFNLENBQUM7QUFBQSxFQUNqQixRQUFRO0FBQUEsSUFDTixPQUFPO0FBQUEsTUFDTCxhQUFhO0FBQUEsUUFDWCxRQUFRO0FBQUEsUUFDUixjQUFjO0FBQUEsUUFDZCxPQUFPLEtBQUs7QUFDVixjQUFJLElBQUksUUFBUSxRQUFRLFNBQVMsV0FBVyxFQUFHLFFBQU87QUFBQSxRQUN4RDtBQUFBLE1BQ0Y7QUFBQSxNQUNBLFVBQWdCLEVBQUUsUUFBUSx5QkFBeUIsY0FBYyxLQUFLO0FBQUEsTUFDdEUsZ0JBQWdCLEVBQUUsUUFBUSx5QkFBeUIsY0FBYyxLQUFLO0FBQUEsTUFDdEUsV0FBZ0IsRUFBRSxRQUFRLHlCQUF5QixjQUFjLEtBQUs7QUFBQSxNQUN0RSxjQUFnQixFQUFFLFFBQVEseUJBQXlCLGNBQWMsS0FBSztBQUFBLE1BQ3RFLGdCQUFnQixFQUFFLFFBQVEseUJBQXlCLGNBQWMsS0FBSztBQUFBLE1BQ3RFLGFBQWdCLEVBQUUsUUFBUSx5QkFBeUIsY0FBYyxLQUFLO0FBQUEsTUFDdEUsZUFBZ0IsRUFBRSxRQUFRLHlCQUF5QixjQUFjLEtBQUs7QUFBQSxNQUN0RSxTQUFnQixFQUFFLFFBQVEseUJBQXlCLGNBQWMsS0FBSztBQUFBLElBQ3hFO0FBQUEsRUFDRjtBQUNGLENBQUM7IiwKICAibmFtZXMiOiBbXQp9Cg==
