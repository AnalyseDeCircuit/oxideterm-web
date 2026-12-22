import type { LangKey } from "./index";
import type { PluginEntry } from "@/lib/plugins";

// Localize what each plugin does, not its version, targets or other registry metadata.
const descriptions: Record<string, [string, string]> = {
  "com.oxideterm.remote-desktop.rdp": [
    "通过 RDP 连接 Windows 远程桌面，支持剪贴板、音频和 SSH 跳板机。",
    "透過 RDP 連線至 Windows 遠端桌面，支援剪貼簿、音訊和 SSH 跳板機。",
  ],
  "com.oxideterm.remote-desktop.vnc": [
    "在终端旁打开 VNC 远程桌面，支持剪贴板、音频和 SSH 跳板机。",
    "在終端機旁開啟 VNC 遠端桌面，支援剪貼簿、音訊和 SSH 跳板機。",
  ],
  "com.oxideterm.remote-desktop.spice": [
    "使用 SPICE 访问虚拟机远程桌面，支持共享文件夹、虚拟光驱和文件上传。",
    "使用 SPICE 存取虛擬機器的遠端桌面，支援共用資料夾、虛擬光碟機和檔案上傳。",
  ],
  "com.oxideterm.x11.vcxsrv": [
    "在 Windows 上通过 SSH 的 X11 转发打开远程图形应用，支持 x64 和 ARM64。",
    "在 Windows 上透過 SSH 的 X11 轉送開啟遠端圖形應用程式，支援 x64 和 ARM64。",
  ],
  "com.oxideterm.terminal.et": [
    "网络或 IP 地址变化后自动重连，保留终端历史，支持 tmux 和端口转发。",
    "網路或 IP 位址變更後自動重新連線，保留終端機歷史，支援 tmux 和連接埠轉送。",
  ],
  "com.oxideterm.terminal.mosh": [
    "在不同网络间漫游，通过本地输入预测减少高延迟下的打字等待。",
    "在不同網路間漫遊，透過本機輸入預測減少高延遲下的打字等待。",
  ],
  "com.oxideterm.examples.host-tools-dashboard": [
    "从工作区看板继续最近的工作，查看固定的快捷入口、运行中的任务和待处理问题。",
    "從工作區看板接續最近的工作，查看釘選的捷徑、執行中的任務與待處理問題。",
  ],
  "com.oxideterm.preview.pdf": [
    "直接在文件浏览器中预览 PDF 文档，支持翻页和缩放。",
    "直接在檔案瀏覽器中預覽 PDF 文件，支援翻頁和縮放。",
  ],
  "com.oxideterm.preview.sqlite": [
    "以只读方式预览 SQLite 数据库，浏览表结构和分页数据。",
    "以唯讀方式預覽 SQLite 資料庫，瀏覽資料表和分頁資料。",
  ],
  "com.oxideterm.preview.certificate": [
    "查看 PEM 和 DER 文件中的证书信息，不显示私钥。",
    "檢視 PEM 和 DER 檔案中的憑證資訊，不顯示私鑰。",
  ],
  "com.oxideterm.preview.binary": [
    "检查 ELF、Mach-O 和 PE 二进制文件的元数据、分节与 SHA-256。",
    "檢視 ELF、Mach-O 和 PE 二進位檔案的中繼資料、區段與 SHA-256。",
  ],
  "com.oxideterm.toolbox": [
    "在本地处理编码转换、JSON、时间和文本，计算摘要或生成随机值。",
    "在本機處理編碼轉換、JSON、時間和文字，計算摘要或產生隨機值。",
  ],
  "com.oxideterm.sources.tailscale": [
    "发现本机 Tailscale 客户端可见的设备，准备 SSH 连接。",
    "探索本機 Tailscale 用戶端可見的裝置，準備 SSH 連線。",
  ],
  "com.oxideterm.sources.ansible": [
    "从 Ansible 主机清单中发现服务器，准备 SSH 连接。",
    "從 Ansible 主機清單中探索伺服器，準備 SSH 連線。",
  ],
  "com.oxideterm.auth.fido2": [
    "使用已有的 ed25519-sk 或 ecdsa-sk 硬件安全密钥进行 SSH 认证。",
    "使用現有的 ed25519-sk 或 ecdsa-sk 硬體安全金鑰進行 SSH 驗證。",
  ],
  "com.oxideterm.mqtt": [
    "在终端旁订阅、查看和发布 MQTT 消息。",
    "在終端機旁訂閱、檢視和發佈 MQTT 訊息。",
  ],
  "com.oxideterm.ide.agent": [
    "按需上传 Linux 远程代理，加快通过 SSH 操作远程 IDE 文件的速度。",
    "視需要上傳 Linux 遠端代理程式，加快透過 SSH 操作遠端 IDE 檔案的速度。",
  ],
  "com.xiaox.microcon-helper": [
    "配置 MicroCon 串口桥接并监控设备状态。",
    "設定 MicroCon 串列埠橋接並監控裝置狀態。",
  ],
  "io.github.bilityleu.docker-discovery": [
    "按 Compose 项目分组查看运行中的 Docker 容器，直接打开交互式终端。",
    "依 Compose 專案分組檢視執行中的 Docker 容器，直接開啟互動式終端機。",
  ],
  "io.github.bilityleu.jumpserver-discovery": [
    "按权限树浏览 JumpServer 堡垒机资产，使用已授权的账号建立 SSH 连接。",
    "依權限樹瀏覽 JumpServer 堡壘機資產，使用已授權的帳號建立 SSH 連線。",
  ],
  "com.exolynk.language.exs": [
    "为 ExS 提供语法高亮。启用后会覆盖 .exs 文件（含 mix.exs）的 Elixir 高亮，不影响 .ex 文件。",
    "為 ExS 提供語法醒目提示。啟用後會覆寫 .exs 檔案（含 mix.exs）的 Elixir 顯示設定，不影響 .ex 檔案。",
  ],
};

export function pluginDescription(plugin: PluginEntry, lang: LangKey): string {
  if (lang !== "zh-hans" && lang !== "zh-hant") return plugin.description;
  const traditional = lang === "zh-hant";
  const translation = descriptions[plugin.id];
  if (translation) return translation[traditional ? 1 : 0];
  if (plugin.id.startsWith("com.oxideterm.acp.")) {
    return traditional
      ? "透過 ACP 連接本機已安裝的 " + plugin.name + "，在終端機旁使用 AI 程式設計助手。"
      : "通过 ACP 连接本机已安装的 " + plugin.name + "，在终端旁使用 AI 编程助手。";
  }
  if (plugin.id.startsWith("com.oxideterm.background.")) {
    return traditional ? "在終端機中循環播放這款 4K 動態桌布。" : "在终端中循环播放这款 4K 动态壁纸。";
  }
  if (plugin.id.startsWith("com.oxideterm.language.")) {
    const name = plugin.name.replace(/ Language Support$/, "");
    const folding = plugin.description.includes("and folding");
    return traditional
      ? "為 " + name + " 提供語法醒目提示" + (folding ? "與程式碼摺疊。" : "。")
      : "为 " + name + " 提供语法高亮" + (folding ? "与代码折叠。" : "。");
  }
  return plugin.description;
}
