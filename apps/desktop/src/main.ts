import { app, BrowserWindow, ipcMain, shell } from "electron";
import path from "node:path";
import fs from "node:fs/promises";
import { AgentRequest, AgentResult, runAgent } from "@nexus/core";

const historyPath = () => path.join(app.getPath("userData"), "mission-history.json");
async function readHistory(): Promise<AgentResult[]> {
  try { return JSON.parse(await fs.readFile(historyPath(), "utf8")); } catch { return []; }
}
async function saveResult(result: AgentResult) {
  const history = await readHistory();
  await fs.writeFile(historyPath(), JSON.stringify([result, ...history].slice(0, 100), null, 2), { mode: 0o600 });
}

function createWindow() {
  const window = new BrowserWindow({
    width: 1440, height: 940, minWidth: 900, minHeight: 650,
    titleBarStyle: "hiddenInset", backgroundColor: "#f1f2f7",
    webPreferences: { preload: path.join(__dirname, "preload.js"), contextIsolation: true, nodeIntegration: false, sandbox: true }
  });
  window.webContents.setWindowOpenHandler(({ url }) => { if (url.startsWith("https://")) void shell.openExternal(url); return { action: "deny" }; });
  window.webContents.on("will-navigate", (event, url) => { if (!url.startsWith("file:") && !url.startsWith("http://localhost:3000")) event.preventDefault(); });
  if (process.env.NEXUS_DEV_URL) void window.loadURL(process.env.NEXUS_DEV_URL);
  else void window.loadFile(path.join(process.resourcesPath, "web", "index.html"));
}

app.whenReady().then(() => {
  ipcMain.handle("agent:run", async (_event, request: AgentRequest) => { const result = await runAgent(request); await saveResult(result); return result; });
  ipcMain.handle("agent:history", readHistory);
  createWindow();
  app.on("activate", () => { if (BrowserWindow.getAllWindows().length === 0) createWindow(); });
});
app.on("window-all-closed", () => { if (process.platform !== "darwin") app.quit(); });
