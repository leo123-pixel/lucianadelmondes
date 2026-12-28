import { describe, expect, it } from "vitest";
import { enderecoDaFoto } from "./fotos";

describe("enderecoDaFoto", () => {
  it("resolves storage public and full addresses", () => {
    const supabase = () => "https://projeto.supabase.co/";
    expect(enderecoDaFoto("media/vitrine/m1/f1.webp", supabase)).toBe(
      "https://projeto.supabase.co/storage/v1/object/public/media/vitrine/m1/f1.webp",
    );
    const semUso = () => {
      throw new Error("não precisa do endereço do Supabase");
    };
    expect(enderecoDaFoto("beltone/modelos/x/01.webp", semUso)).toBe("/beltone/modelos/x/01.webp");
    expect(enderecoDaFoto("/beltone/01.webp", semUso)).toBe("/beltone/01.webp");
    expect(enderecoDaFoto("https://cdn.example/03.webp", semUso)).toBe(
      "https://cdn.example/03.webp",
    );
  });
});
