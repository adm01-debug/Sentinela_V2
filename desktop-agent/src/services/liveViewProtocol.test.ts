import { describe, expect, it } from "vitest";
import {
  buildMetricsPayload,
  mapEndReason,
  parseHandshake,
  realtimeSocketUrl,
  shouldAcceptOffer,
  MAX_SESSION_MS,
} from "./liveViewProtocol";

function handshake(overrides: Record<string, unknown> = {}) {
  return {
    agent_id: "agent-1",
    company_id: "company-1",
    employee_name: "Ana",
    channel: "live-view:agent-1",
    realtime: { url: "https://proj.supabase.co/realtime/v1", publishable_key: "pk", vsn: "1.0.0" },
    ice_servers: [{ urls: "stun:stun.l.google.com:19302" }],
    consent_window_ms: 45000,
    max_session_ms: 1800000,
    open_session: null,
    ...overrides,
  };
}

describe("liveViewProtocol.parseHandshake", () => {
  it("aceita o contrato completo devolvido pela edge", () => {
    const parsed = parseHandshake(handshake());
    expect(parsed).not.toBeNull();
    expect(parsed?.channel).toBe("live-view:agent-1");
    expect(parsed?.ice_servers).toHaveLength(1);
  });

  it("recusa contrato sem canal, sem realtime ou sem agente", () => {
    expect(parseHandshake(null)).toBeNull();
    expect(parseHandshake(handshake({ channel: "" }))).toBeNull();
    expect(parseHandshake(handshake({ agent_id: undefined }))).toBeNull();
    expect(parseHandshake(handshake({ realtime: { url: "", publishable_key: "" } }))).toBeNull();
  });

  it("usa os limites padrao quando a edge nao informa", () => {
    const parsed = parseHandshake(handshake({ consent_window_ms: 0, max_session_ms: undefined }));
    expect(parsed?.consent_window_ms).toBe(45000);
    expect(parsed?.max_session_ms).toBe(MAX_SESSION_MS);
  });

  it("descarta servidor ICE invalido, aceita lista de urls e preserva credenciais TURN", () => {
    const parsed = parseHandshake(
      handshake({
        ice_servers: [
          { urls: "" },
          { urls: ["turn:t.example.com"], username: "u", credential: "c" },
        ],
        realtime: { url: "https://x/realtime/v1", publishable_key: "pk" },
      })
    );
    expect(parsed?.ice_servers).toEqual([
      { urls: ["turn:t.example.com"], username: "u", credential: "c" },
    ]);
    expect(parsed?.realtime.vsn).toBe("1.0.0");
  });
});

describe("liveViewProtocol.shouldAcceptOffer", () => {
  it("exige evento offer com session_id e sdp", () => {
    expect(shouldAcceptOffer({ event: "offer", session_id: "s1", sdp: "v=0" })).toBe(true);
    expect(shouldAcceptOffer({ event: "offer", session_id: "s1" })).toBe(false);
    expect(shouldAcceptOffer({ event: "ice", session_id: "s1", sdp: "v=0" })).toBe(false);
    expect(shouldAcceptOffer("offer")).toBe(false);
    expect(shouldAcceptOffer(null)).toBe(false);
  });
});

describe("liveViewProtocol.mapEndReason", () => {
  it("so aceita motivos da lista, o resto vira error", () => {
    expect(mapEndReason("viewer_stopped")).toBe("viewer_stopped");
    expect(mapEndReason("os_stopped")).toBe("os_stopped");
    expect(mapEndReason("qualquer_coisa")).toBe("error");
    expect(mapEndReason(undefined)).toBe("error");
  });
});

describe("liveViewProtocol.buildMetricsPayload", () => {
  it("mantem apenas escalares finitos", () => {
    expect(buildMetricsPayload({ fps: 12, bitrateKbps: 900 })).toEqual({
      fps: 12,
      bitrateKbps: 900,
    });
    expect(buildMetricsPayload({ fps: Number.NaN, bitrateKbps: 10 })).toEqual({ bitrateKbps: 10 });
    expect(buildMetricsPayload({ nested: { a: 1 } })).toBeNull();
    expect(buildMetricsPayload({})).toBeNull();
    expect(buildMetricsPayload(null)).toBeNull();
  });
});

describe("liveViewProtocol.realtimeSocketUrl", () => {
  it("troca http por ws e leva apikey/vsn", () => {
    expect(
      realtimeSocketUrl({
        url: "https://p.supabase.co/realtime/v1",
        publishable_key: "pk",
        vsn: "1.0.0",
      })
    ).toBe("wss://p.supabase.co/realtime/v1/websocket?apikey=pk&vsn=1.0.0");
  });
});
