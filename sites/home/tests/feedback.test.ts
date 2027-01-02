import { expect, it } from "vitest";
import { cameFrom, compose, device, gmail, isKind, mailto } from "../src/lib/feedback";

const note = { kind: "bug", place: "Maths", page: "maths.thamizhthaenee.com/games/add/", message: "  4 + 5 = 9 & more?\nகா #2  ", device: "iPhone, Safari, screen 390 x 844" } as const;

it("the email holds every part, and survives the trip through a link", () => {
  const m = compose(note);
  expect(m.subject).toBe("[Thaenee Problem (bug)] Maths");
  expect(m.body).toBe("4 + 5 = 9 & more?\nகா #2\n\n---\nCategory: Problem (bug)\nSite: Maths\nPage or game: maths.thamizhthaenee.com/games/add/\nDevice: iPhone, Safari, screen 390 x 844");
  const a = new URL(mailto("a@b.com", m));
  expect(a.pathname).toBe("a@b.com");
  expect(a.href).not.toContain("+"); // email apps show a plus sign as it is
  expect(a.searchParams.get("subject")).toBe(m.subject);
  expect(a.searchParams.get("body")).toBe(m.body.replace(/\n/g, "\r\n"));
  const g = new URL(gmail("a@b.com", m));
  expect([g.searchParams.get("to"), g.searchParams.get("su"), g.searchParams.get("body")]).toEqual(["a@b.com", m.subject, m.body]);
});
it("nobody can add a second address or a fake line through the page box", () => {
  const m = compose({ ...note, page: "x&bcc=c@d.com\nSite: Tamil", device: "" });
  expect(m.body).toContain("Page or game: x&bcc=c@d.com Site: Tamil");
  expect(m.body).not.toContain("Device");
  expect([...new URL(mailto("a@b.com", m)).searchParams.keys()]).toEqual(["subject", "body"]);
});
it("only our own pages are taken from the address", () => {
  expect(cameFrom("#page=https%3A%2F%2Ftamil.thamizhthaenee.com%2Fletters%2F")).toEqual({ page: "tamil.thamizhthaenee.com/letters/", place: "Tamil" });
  expect(cameFrom("#page=https://thamizhthaenee.com/about/")?.place).toBe("Front page");
  for (const bad of ["", "#page=", "#page=javascript:alert(1)", "#page=https://evil.com/", "#page=https://thamizhthaenee.com.evil.com/", "#page=http://maths.thamizhthaenee.com/"]) expect(cameFrom(bad), bad).toBeNull();
  expect([isKind("bug"), isKind("toString"), isKind(null)]).toEqual([true, false, false]);
});
it("names the device simply", () => {
  const ios = "Mozilla/5.0 (iPhone; CPU iPhone OS 19_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/19.0 Mobile/15E148 Safari/604.1";
  const mac = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0 Safari/537.36";
  expect(device(ios, 5, 390, 844)).toBe("iPhone, Safari, screen 390 x 844");
  expect(device(mac, 0, 1440, 900)).toBe("Mac, Chrome, screen 1440 x 900");
  expect(device(mac.replace("Chrome/143.0 ", ""), 5, 820, 1180)).toBe("iPad, Safari, screen 820 x 1180");
  expect(device("Mozilla/5.0 (Linux; Android 16; SM-S921B) AppleWebKit/537.36 (KHTML, like Gecko) SamsungBrowser/29 Chrome/136 Mobile Safari/537.36", 5, 360, 780)).toBe("Android phone, Samsung Internet, screen 360 x 780");
});
