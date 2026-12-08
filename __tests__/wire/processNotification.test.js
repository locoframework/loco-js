import { jest } from "@jest/globals";
import Loco from "loco";
import { Models } from "models";
import { subscribe } from "index";
import processNotification from "wire/processNotification";

// all loco-js needs from a model
class Article {
  static identity = "Article";
  static getIdentity() {
    return this.identity;
  }
  static getRemoteName() {
    return this.identity;
  }

  constructor({ id }) {
    this.id = id;
  }

  getIdentity() {
    return this.constructor.getIdentity();
  }
}

Models.Article = Article;

const loco = new Loco();
loco.init({ cable: null });

it("returns true for a registered model, even with no subscribers", () => {
  const result = processNotification({
    loco: { idempotency_key: "aea41272f11ea5c75db8ba589156771e" },
    type: "created",
    payload: { id: 1 },
    obj_class: "Article",
    obj_id: 1,
  });
  expect(result).toBe(true);
});

it("returns false on a doubled idempotency key", () => {
  const notification = {
    loco: { idempotency_key: "4ea41272f11ea5c75db8ba5891567713" },
    type: "created",
    payload: { id: 1 },
    obj_class: "Article",
    obj_id: 1,
  };
  expect(processNotification(notification)).toBe(true);
  expect(processNotification(notification)).toBe(false);
});

describe("subscribers", () => {
  const notify = (key, id) =>
    processNotification({
      loco: { idempotency_key: key },
      type: "updated",
      payload: { title: "Hi" },
      obj_class: "Article",
      obj_id: id,
    });

  it("calls the record's subscribers with the event, the class's with the identity too", () => {
    const record = jest.fn();
    const other = jest.fn();
    const klass = jest.fn();
    const stopRecord = subscribe({ to: new Article({ id: 5 }), with: record });
    const stopOther = subscribe({ to: new Article({ id: 6 }), with: other });
    const stopClass = subscribe({ to: Article, with: klass });

    notify("subscribers-1", 5);

    expect(record).toHaveBeenCalledWith("updated", { title: "Hi", id: 5 });
    expect(other).not.toHaveBeenCalled();
    expect(klass).toHaveBeenCalledWith("Article updated", {
      title: "Hi",
      id: 5,
    });
    stopRecord();
    stopOther();
    stopClass();
  });

  it("stops calling a callback once unsubscribed", () => {
    const fn = jest.fn();
    const unsubscribe = subscribe({ to: new Article({ id: 5 }), with: fn });
    unsubscribe();
    notify("subscribers-2", 5);
    expect(fn).not.toHaveBeenCalled();
  });

  it("subscribes a callback to a target once", () => {
    const fn = jest.fn();
    const unsubscribe = subscribe({ to: Article, with: fn });
    subscribe({ to: Article, with: fn })(); // a no-op: not the 1st subscription
    notify("subscribers-3", 5);
    expect(fn).toHaveBeenCalledTimes(1);
    unsubscribe();
  });
});

it("returns false if idempotency key has been received already", () => {
  const notification = {
    loco: { idempotency_key: "aea41272f11ea5c75db8ba589156771e" },
    type: "created",
    payload: { id: 1 },
    obj_class: "Article",
    obj_id: 1,
  };
  const result = processNotification(notification);
  expect(result).toBe(false);
});

it("sends notification to notification center if model is undefined", () => {
  const notification = {
    loco: { idempotency_key: "aea41272f11ea5c75db8ba589156771f" },
    type: "created",
    payload: { id: 1 },
    obj_class: "UnknownModel",
    obj_id: 1,
  };
  const notificationCenter = jest.fn();
  const emit = () => {};
  const result = processNotification(notification, {
    notificationCenter,
    emit,
  });
  expect(result).toBe(false);
  expect(notificationCenter).toHaveBeenCalledWith(
    {
      type: "UnknownModel created",
      payload: {
        id: 1,
      },
    },
    emit,
  );
});

it("sends notification to notification center if model is defined", () => {
  const notification = {
    loco: { idempotency_key: "aea41272f11ea5c75db8ba589156771g" },
    type: "created",
    payload: { id: 1 },
    obj_class: "Article",
    obj_id: 1,
  };
  const notificationCenter = jest.fn();
  const emit = () => {};
  processNotification(notification, { notificationCenter, emit });
  expect(notificationCenter).toHaveBeenCalledWith(
    {
      type: "Article created",
      payload: {
        id: 1,
      },
    },
    emit,
  );
});

it("does not treat notifications without an idempotency key as duplicates", () => {
  const notification = {
    loco: { idempotency_key: null },
    type: "PING",
    payload: {},
    obj_class: null,
    obj_id: null,
  };
  expect(processNotification(notification)).toBe(true);
  expect(processNotification(notification)).toBe(true);
});

it("merges the record subject's id into the payload", () => {
  const notificationCenter = jest.fn();
  const emit = () => {};
  processNotification(
    {
      loco: { idempotency_key: "merge-id-1" },
      type: "created",
      payload: { title: "Hi" },
      obj_class: "UnknownModel",
      obj_id: 7,
    },
    { notificationCenter, emit },
  );
  expect(notificationCenter).toHaveBeenCalledWith(
    { type: "UnknownModel created", payload: { title: "Hi", id: 7 } },
    emit,
  );
});
