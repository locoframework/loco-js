class Cable {
  constructor(consumer) {
    this.consumer = consumer;
    this.subscription = null;
  }

  connect(line) {
    // the consumer keeps its subscriptions across disconnects and resubscribes
    // them on open — creating another would deliver every message twice
    if (this.subscription) return this.consumer.connect();
    this.subscription = this.consumer.subscriptions.create(
      { channel: "Loco::NotificationCenterChannel" },
      {
        connected: () => line.connected(),
        disconnected: () => line.disconnected(),
        rejected: () => line.rejected(),
        received: (payload) => line.received(payload),
      },
    );
  }

  disconnect() {
    this.consumer.disconnect();
  }

  send(payload) {
    this.subscription.send(payload);
  }
}

export default Cable;
