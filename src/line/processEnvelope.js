import processNotification from "./../wire/processNotification.js";

// Every server message is `{ loco: {...} }`; a notification also carries
// `type` and `payload` next to it, a control message (ping, uuid) does not.
export default (data, line) => {
  const { ping, uuid, synced_at } = data.loco;
  if (ping === true) {
    line.pong();
  }
  if (line.wire == null) return;
  if (typeof uuid === "string") {
    console.log(`uuid: ${uuid}`);
    line.wire.uuid = uuid;
  }
  // a ping carries the sync point too, so an idle client keeps it fresh
  if (typeof synced_at === "string" && !line.wire.catchingUp) {
    line.wire.syncedAt = synced_at;
  }
  if (data.payload === undefined) return;
  processNotification(data, {
    log: line.wire.log,
    notificationCenter: line.notificationCenter,
    emit: line.send,
    handled: line.wire.handled,
  });
};
