import { DurableObject } from "cloudflare:workers";

const MAX_MESSAGE = 300000;

function roomCode(value) {
  const code = String(value || "").toUpperCase().replace(/[^A-Z0-9]/g, "");
  return code.length >= 4 && code.length <= 8 ? code : "";
}

function attachment(ws) {
  const value = ws.deserializeAttachment();
  return value && typeof value === "object" ? value : {};
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === "/sync") {
      if (request.method !== "GET") return new Response("expected GET", { status: 400 });
      if (request.headers.get("Upgrade") !== "websocket") {
        return new Response("expected websocket", { status: 426 });
      }
      const room = roomCode(url.searchParams.get("room"));
      if (!room) return new Response("bad room", { status: 400 });
      const stub = env.SYNC_ROOM.getByName(room);
      return stub.fetch(request);
    }
    return env.ASSETS.fetch(request);
  },
};

export class SyncRoom extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
  }

  async fetch(request) {
    const pair = new WebSocketPair();
    const [client, server] = Object.values(pair);
    const role = new URL(request.url).searchParams.get("role") === "host" ? "host" : "cohost";
    this.ctx.acceptWebSocket(server);
    server.serializeAttachment({ role });
    if (role === "cohost") {
      const latest = await this.ctx.storage.get("latest");
      if (typeof latest === "string") {
        try { server.send(latest); } catch (_) {}
      }
    }
    this.pushPresence();
    return new Response(null, { status: 101, webSocket: client });
  }

  async webSocketMessage(ws, message) {
    const text = typeof message === "string" ? message : new TextDecoder().decode(message);
    if (!text || text.length > MAX_MESSAGE) return;
    let data;
    try { data = JSON.parse(text); } catch (_) { return; }
    if (!data || typeof data !== "object") return;
    const role = attachment(ws).role;
    if (data.type === "SYNC_STATE" && role === "host") {
      await this.ctx.storage.put("latest", text);
      this.sendTo("cohost", text);
      return;
    }
    if (data.type === "CMD" && role === "cohost") {
      this.sendTo("host", text);
      return;
    }
    if (data.type === "PING") {
      try { ws.send(JSON.stringify({ type: "PONG" })); } catch (_) {}
    }
  }

  async webSocketClose(ws, code, reason) {
    try { ws.close(code, reason); } catch (_) {}
    this.pushPresence();
  }

  async webSocketError(ws) {
    try { ws.close(); } catch (_) {}
    this.pushPresence();
  }

  sendTo(role, text) {
    for (const sock of this.ctx.getWebSockets()) {
      if (attachment(sock).role !== role) continue;
      try { sock.send(text); } catch (_) {}
    }
  }

  pushPresence() {
    let hosts = 0;
    let cohosts = 0;
    const sockets = this.ctx.getWebSockets();
    for (const sock of sockets) {
      if (attachment(sock).role === "host") hosts += 1;
      else cohosts += 1;
    }
    const text = JSON.stringify({ type: "PRESENCE", hosts, cohosts });
    for (const sock of sockets) {
      try { sock.send(text); } catch (_) {}
    }
  }
}
