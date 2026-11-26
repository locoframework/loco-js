import { jest } from "@jest/globals";
import Loco from "loco";
import mockXHR from "../__mock__/xhr.js";
import processEnvelope from "line/processEnvelope";
import Wire from "wire";
import { Models } from "loco-js-model";

class Article extends Models.Base {
  static identity = "Article";
}

Models.Article = Article;

test("setting token correctly", () => {
  const wire = new Wire({});
  wire.token = "123qweasdzxc";
  expect(wire._requestParams()).toEqual({
    synced_at: null,
    token: "123qweasdzxc",
  });
});

describe("#_getURL", () => {
  it("returns url with choosen protocol", () => {
    const wire = getWire();
    wire.ssl = true;
    const [protocol] = wire._getURL().split("/");
    expect(protocol).toEqual("https:");
  });

  it("return correct notifications's location", () => {
    const wire = getWire();
    wire.location = "nc";
    const [, , , location] = wire._getURL().split("/");
    expect(location).toEqual("nc");
  });
});

describe("#setPollingTime", () => {
  it("can change polling time", () => {
    const wire = getWire();
    expect(wire.pollingTime).toEqual(3000);
    const pollingInterval = wire.pollingInterval;
    wire.setPollingTime(10000);
    expect(wire.pollingTime).toEqual(10000);
    expect(wire.pollingInterval).not.toEqual(pollingInterval);
  });
});

describe("@site setter", () => {
  it("can set max size of notifications", () => {
    const wire = getWire();
    wire.size = 10;
    expect(wire.size).toEqual(10);
  });
});

const getWire = () => {
  const loco = new Loco();
  loco.init({ cable: null });
  return loco.wire;
};

describe("catching up", () => {
  const respond = (xhr, body) =>
    xhr.onload({ target: { status: 200, response: JSON.stringify(body) } });

  const setup = () => {
    const xhr = mockXHR();
    const notificationCenter = jest.fn();
    const wire = new Wire({ size: 1 }, notificationCenter, {});
    wire.check();
    return { xhr, wire, notificationCenter };
  };

  it("reports a gap once, after the last page", () => {
    const { xhr, wire, notificationCenter } = setup();
    respond(xhr, {
      notifications: [{ loco: { idempotency_key: "a" }, type: "PING" }],
      synced_at: "2026-11-26T10:00:00.000000Z",
      gap: true,
    });
    expect(notificationCenter).not.toHaveBeenCalledWith({ loco: "gap" });
    respond(xhr, {
      notifications: [],
      synced_at: "2026-11-26T10:00:05.000000Z",
      gap: true,
    });
    const gaps = notificationCenter.mock.calls.filter(
      ([n]) => n.loco === "gap",
    );
    expect(gaps).toHaveLength(1);
    expect(wire.catchingUp).toBe(false);
  });

  it("a ping moves the sync point only once caught up", () => {
    const { xhr, wire } = setup();
    const line = { wire, pong: jest.fn() };
    const ping = {
      loco: { ping: true, synced_at: "2026-11-26T11:00:00.000000Z" },
    };
    processEnvelope(ping, line);
    expect(wire.syncedAt).toBeNull();
    respond(xhr, {
      notifications: [],
      synced_at: "2026-11-26T10:00:00.000000Z",
    });
    processEnvelope(ping, line);
    expect(wire.syncedAt).toEqual("2026-11-26T11:00:00.000000Z");
  });
});

describe("#connect", () => {
  it("doesn't leave an earlier polling timer running", () => {
    jest.useFakeTimers();
    const wire = new Wire({}, () => {}, {});
    wire.connect();
    wire.connect();
    wire.disconnect();
    expect(jest.getTimerCount()).toEqual(0);
    jest.useRealTimers();
  });
});
