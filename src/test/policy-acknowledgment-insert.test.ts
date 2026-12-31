import { describe, it, expect, vi, beforeEach } from "vitest";

const POLICY_EQ = vi.fn();
const POLICY_SELECT = vi.fn();
const ACK_INSERT = vi.fn();

vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    from: (table: string) => {
      if (table === "security_policies") {
        const builder: { select: typeof POLICY_SELECT; eq?: typeof POLICY_EQ } = {
          select: POLICY_SELECT,
        };
        POLICY_SELECT.mockReturnValue(builder);
        builder.eq = POLICY_EQ;
        return builder;
      }
      return { insert: ACK_INSERT };
    },
  },
}));

vi.mock("@/hooks/useAuth", () => ({ useAuth: () => ({ user: null }) }));
vi.mock("@/hooks/use-toast", () => ({ useToast: () => ({ toast: vi.fn() }) }));
vi.mock("@/lib/logger", () => ({ logger: { error: vi.fn(), warn: vi.fn(), info: vi.fn() } }));

import { insertAcknowledgment } from "@/components/PolicyAcknowledgmentDialog";

const input = {
  photoUrl: "https://x/photo.jpg",
  latitude: -23.5,
  longitude: -46.6,
  locationAddress: "Rua A, 10",
  deviceName: "Jest UA",
};

describe("insertAcknowledgment", () => {
  beforeEach(() => {
    POLICY_SELECT.mockClear();
    POLICY_EQ.mockReset();
    ACK_INSERT.mockReset();
  });

  it("grava um aceite por politica vigente, vinculado pela policy_id", async () => {
    POLICY_EQ.mockResolvedValue({ data: [{ id: "p1" }, { id: "p2" }], error: null });
    ACK_INSERT.mockResolvedValue({ error: null });

    const result = await insertAcknowledgment("u1", "Ana", input);

    expect(result.error).toBeNull();
    expect(result.policyIds).toEqual(["p1", "p2"]);
    expect(ACK_INSERT).toHaveBeenCalledTimes(1);
    const rows = ACK_INSERT.mock.calls[0][0] as Array<Record<string, unknown>>;
    expect(rows).toHaveLength(2);
    expect(rows.map((row) => row.policy_id)).toEqual(["p1", "p2"]);
    expect(rows[0]).toMatchObject({
      employee_name: "Ana",
      user_id: "u1",
      photo_url: "https://x/photo.jpg",
      latitude: -23.5,
      longitude: -46.6,
      location_address: "Rua A, 10",
      device_name: "Jest UA",
      policy_version: "1.0",
    });
  });

  it("regrava sem policy_id quando a coluna ainda nao existe no banco", async () => {
    POLICY_EQ.mockResolvedValue({ data: [{ id: "p1" }], error: null });
    ACK_INSERT.mockResolvedValueOnce({
      error: { code: "PGRST204", message: "Could not find the 'policy_id' column" },
    }).mockResolvedValueOnce({ error: null });

    const result = await insertAcknowledgment("u1", "Ana", input);

    expect(result.error).toBeNull();
    expect(ACK_INSERT).toHaveBeenCalledTimes(2);
    const fallback = ACK_INSERT.mock.calls[1][0] as Record<string, unknown>;
    expect(fallback.policy_id).toBeUndefined();
    expect(fallback.employee_name).toBe("Ana");
  });

  it("propaga erro que nao seja de coluna ausente", async () => {
    POLICY_EQ.mockResolvedValue({ data: [{ id: "p1" }], error: null });
    ACK_INSERT.mockResolvedValue({ error: { code: "42501", message: "permission denied" } });

    const result = await insertAcknowledgment("u1", "Ana", input);

    expect(result.error).toMatchObject({ code: "42501" });
    expect(ACK_INSERT).toHaveBeenCalledTimes(1);
  });

  it("grava um unico aceite quando nao ha politica vigente", async () => {
    POLICY_EQ.mockResolvedValue({ data: [], error: null });
    ACK_INSERT.mockResolvedValue({ error: null });

    const result = await insertAcknowledgment("u1", "Ana", input);

    expect(result.error).toBeNull();
    const record = ACK_INSERT.mock.calls[0][0] as Record<string, unknown>;
    expect(record.policy_id).toBeUndefined();
  });
});
