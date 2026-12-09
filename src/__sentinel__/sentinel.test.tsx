import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

function Sentinel() {
  return <p role="status">sentinela</p>;
}

describe("sentinel", () => {
  it("tsx test under src runs", () => {
    render(<Sentinel />);
    expect(screen.getByRole("status")).toHaveTextContent("sentinela");
  });
});
