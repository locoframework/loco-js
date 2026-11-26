import { jest } from "@jest/globals";
import Cable from "line/cable";
import { init } from "index";

class WsClient {
  connect(line) {
    line.connected();
  }

  disconnect() {
    return "disconnected";
  }

  send(payload) {
    return payload;
  }
}

const getLine = () => {
  return init({
    wsClient: new WsClient(),
    notificationCenter: () => {},
  }).getLine();
};

describe("#disconnect", () => {
  it("calls disconnect on the client", () => {
    expect(getLine().disconnect()).toEqual("disconnected");
  });
});

describe("#send", () => {
  it("returns false if disconnected", () => {
    const line = getLine();
    line.disconnected();
    expect(line.send({ type: "test" })).toEqual(false);
  });
});

describe("Cable#connect", () => {
  it("reuses the subscription when reconnecting", () => {
    const consumer = {
      connect: jest.fn(),
      disconnect: jest.fn(),
      subscriptions: { create: jest.fn(() => ({})) },
    };
    const cable = new Cable(consumer);
    cable.connect({});
    cable.disconnect();
    cable.connect({});
    expect(consumer.subscriptions.create).toHaveBeenCalledTimes(1);
    expect(consumer.connect).toHaveBeenCalledTimes(1);
  });
});
