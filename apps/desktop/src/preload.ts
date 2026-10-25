import { contextBridge, ipcRenderer } from "electron";
import type { AgentRequest, AgentResult } from "@nexus/core";

contextBridge.exposeInMainWorld("nexus", {
  runAgent: (request: AgentRequest): Promise<AgentResult> => ipcRenderer.invoke("agent:run", request),
  history: (): Promise<AgentResult[]> => ipcRenderer.invoke("agent:history"),
  platform: process.platform
});
