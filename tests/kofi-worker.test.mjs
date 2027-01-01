import assert from "node:assert/strict";
import test from "node:test";
import worker from "../tools/kofi/worker.mjs";

const env = {
    DB: {
        prepare() {
            return { async all() { return { results: [{ name: "Lyra" }] }; } };
        }
    }
};

test("supporters endpoint allows both published site origins", async () => {
    for (const origin of ["https://donttellmeimcute.github.io", "https://peakt0p.github.io"]) {
        const response = await worker.fetch(new Request("https://worker.test/supporters", {
            headers: { Origin: origin }
        }), env);

        assert.equal(response.status, 200);
        assert.equal(response.headers.get("Access-Control-Allow-Origin"), origin);
        assert.equal(response.headers.get("Vary"), "Origin");
        assert.deepEqual(await response.json(), { supporters: ["Lyra"] });
    }
});

test("supporters endpoint does not allow unknown origins", async () => {
    const response = await worker.fetch(new Request("https://worker.test/supporters", {
        headers: { Origin: "https://untrusted.example" }
    }), env);

    assert.equal(response.status, 200);
    assert.equal(response.headers.get("Access-Control-Allow-Origin"), null);
});
