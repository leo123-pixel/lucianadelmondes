import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { MapaSobDemanda } from "./mapa";

const ADDRESS = "Rua da Paz, 468, Jardim dos Estados, Campo Grande - MS, 79020-250";

describe("mapa", () => {
  it("como chegar opens directions in a new tab", () => {
    render(<MapaSobDemanda address={ADDRESS} />);
    const link = screen.getByRole("link", { name: /Como chegar/ });
    const url = new URL(link.getAttribute("href") ?? "");
    expect(`${url.origin}${url.pathname}`).toBe("https://www.google.com/maps/dir/");
    expect(url.searchParams.get("api")).toBe("1");
    expect(url.searchParams.get("destination")).toBe(ADDRESS);
    expect(link).toHaveAttribute("target", "_blank");
    expect(link).toHaveAttribute("rel", expect.stringContaining("noopener"));
  });

  it("loads the embed only after carregar mapa", () => {
    const { container } = render(<MapaSobDemanda address={ADDRESS} />);
    // Painel estático: nenhum iframe, nenhum endereço do Google além do link.
    expect(container.querySelector("iframe")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Carregar mapa" }));
    const iframe = container.querySelector("iframe");
    expect(iframe).not.toBeNull();
    const src = new URL(iframe!.getAttribute("src") ?? "");
    expect(src.hostname).toBe("www.google.com");
    expect(src.searchParams.get("q")).toBe(ADDRESS);
    expect(screen.queryByRole("button", { name: "Carregar mapa" })).toBeNull();
    // "Como chegar" continua lá.
    expect(screen.getByRole("link", { name: /Como chegar/ })).toBeInTheDocument();
  });
});
