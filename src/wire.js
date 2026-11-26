import Handled from "./wire/handled.js";
import openRequest from "./wire/openRequest.js";
import processNotification from "./wire/processNotification.js";

class Wire {
  constructor(opts, notificationCenter, reqOpts) {
    this.pollingTime = opts.pollingTime ?? 3000;
    this.log = !!opts.log;
    this.ssl = opts.ssl;
    this.location = opts.location ?? "notification-center";
    this.size = opts.size ?? 100;
    this.protocolWithHost = opts.protocolWithHost;
    this.notificationCenter = notificationCenter;
    this.reqOpts = reqOpts;
    this.handled = new Handled();
    this.syncedAt = null;
    // until a fetch comes back short, the sync point belongs to polling: a ping
    // or a WebSocket notification moving it would skip what's still unfetched
    this.catchingUp = false;
    this.gap = false;
    this.token = null;
    this.pollingInterval = null;
    this.uuid = null;
    this.line = null;
  }

  setLine(line) {
    this.line = line;
  }

  setPollingTime(val) {
    this.pollingTime = val;
    if (this.line?.isConnected) return;
    this.disconnect();
    this.connect();
  }

  connect() {
    this.disconnect();
    this.check();
    this.pollingInterval = setInterval(() => {
      if (this.line?.isConnected && !this.catchingUp) {
        this.disconnect();
        return;
      }
      this.check();
    }, this.pollingTime);
  }

  disconnect() {
    window.clearInterval(this.pollingInterval);
  }

  check() {
    const url = `${this._getURL()}?${new URLSearchParams(this._requestParams())}`;
    const request = openRequest("GET", url, this.reqOpts);
    this.catchingUp = true;
    request.onload = (e) => {
      if (e.target.status >= 200 && e.target.status < 400) {
        const { notifications, synced_at, gap } = JSON.parse(e.target.response);
        this.syncedAt = synced_at;
        this.gap ||= gap === true;

        for (const notification of notifications) {
          processNotification(notification, {
            log: this.log,
            notificationCenter: this.notificationCenter,
            emit: (payload) => this.line?.send(payload),
            handled: this.handled,
          });
        }

        if (notifications.length === this.size) return this.check();

        this.catchingUp = false;
        if (this.gap) {
          // rows older than the server's retention may have been deleted
          // before they were fetched — the app should reload what it shows
          this.gap = false;
          this.notificationCenter({ loco: "gap" });
        }
      }
    };
    request.send();
  }

  _requestParams() {
    const params = { synced_at: this.syncedAt };
    if (this.token != null) params.token = this.token;
    if (this.uuid != null) params.uuid = this.uuid;
    return params;
  }

  _getURL() {
    let [protocol, , host] = window.location.href.split("/");
    if (this.protocolWithHost != null) {
      [protocol, host] = this.protocolWithHost.split("//");
    }
    if (this.ssl != null) {
      protocol = this.ssl ? "https:" : "http:";
    }
    return `${protocol}//${host}/${this.location}`;
  }
}

export default Wire;
