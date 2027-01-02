/** Os rotulos impressos no laudo (edge) sao os mesmos que a tela mostra. */
import { describe, expect, it } from "vitest";
import {
  ROTULO_DA_FONTE,
  ROTULO_DA_SEVERIDADE,
  ROTULO_DA_SITUACAO,
} from "../../supabase/functions/_shared/forensicLabels";
import { CASE_SOURCE_LABEL, CASE_STATUS_LABEL } from "@/hooks/useForensicCases";
import { SEVERITY_LABEL } from "@/lib/severity";

describe("rotulos do laudo", () => {
  it("batem com os da tela", () => {
    expect(ROTULO_DA_SITUACAO).toEqual(CASE_STATUS_LABEL);
    expect(ROTULO_DA_FONTE).toEqual(CASE_SOURCE_LABEL);
    expect(ROTULO_DA_SEVERIDADE).toEqual(SEVERITY_LABEL);
  });
});
