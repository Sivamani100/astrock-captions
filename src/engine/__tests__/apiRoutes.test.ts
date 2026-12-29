import { describe, expect, it } from "vitest";
import { GET as getHealth } from "@/app/api/health/route";
import { POST as postContact } from "@/app/api/contact/route";

describe("API health and contact routes", () => {
  it("GET /api/health returns service status", async () => {
    const res = await getHealth();
    expect(res.status).toBe(200);
    const data = await res.json();
    expect(data.status).toBe("ok");
    expect(data.product).toBe("Kaptions");
    expect(data.domain).toBe("Kaptions.in");
    expect(data.service).toBe("kaptions-engine");
  });

  it("POST /api/contact validates valid and invalid submissions", async () => {
    const badReq = new Request("http://localhost/api/contact", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: "A",
        email: "bad-email",
        topic: "support",
        message: "short",
      }),
    });
    const badRes = await postContact(badReq);
    expect(badRes.status).toBe(400);

    const goodReq = new Request("http://localhost/api/contact", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: "Siva Kumar",
        email: "siva@example.com",
        topic: "support",
        message: "Need help verifying a Telugu caption timeline.",
      }),
    });
    const goodRes = await postContact(goodReq);
    expect(goodRes.status).toBe(200);
    const goodJson = await goodRes.json();
    expect(goodJson.ok).toBe(true);
    expect(goodJson.referenceId).toMatch(/^REQ-/);
  });
});
