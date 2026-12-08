import { forClass, forRecord } from "../subscriptions.js";
import receivedAlready from "../line/idempotencyKeys.js";
import getModelForRemoteName from "../getModelForRemoteName.js";

// Passing `syncedAt` marks this notification as record-scoped, and so
// replayable after a snapshot replaces the collection it wrote to. The tail it
// lands in belongs to one Loco instance, reached through `handled`.
const sendToNotificationCenter = ({
  notificationCenter,
  payload,
  emit,
  type,
  handled,
  syncedAt,
}) => {
  if (notificationCenter == null) return;
  const deliver = () => notificationCenter({ type, payload }, emit);
  deliver();
  if (syncedAt != null) handled?.record(syncedAt, deliver);
};

const deliverForModel = ({
  model,
  id,
  name,
  payload,
  notificationCenter,
  emit,
  handled,
  syncedAt,
}) => {
  const identity = model.getIdentity();
  sendToNotificationCenter({
    notificationCenter,
    payload,
    emit,
    type: `${identity} ${name}`,
    handled,
    syncedAt,
  });
  for (const fn of forRecord(identity, id)) fn(name, payload);
  for (const fn of forClass(identity)) fn(`${identity} ${name}`, payload);
};

export default (
  notification,
  { log, notificationCenter, emit, handled } = {},
) => {
  if (log) console.log(notification);
  const {
    loco: { idempotency_key, synced_at: syncedAt },
    type: name,
    payload: emitted,
    obj_class: className,
    obj_id: id,
  } = notification;
  if (receivedAlready(idempotency_key)) return false;

  // handlers get the record subject's id inside the payload
  const payload = id == null ? emitted : { ...emitted, id };

  // with a subject `type` is the event, e.g. "Article" + "created"
  const type = className == null ? name : `${className} ${name}`;
  if (className == null) {
    sendToNotificationCenter({
      notificationCenter,
      payload,
      emit,
      type,
      handled,
    });
    return true;
  }

  const model = getModelForRemoteName(className);
  if (model === undefined) {
    sendToNotificationCenter({
      notificationCenter,
      payload,
      emit,
      type,
      handled,
      syncedAt,
    });
    return false;
  }

  deliverForModel({
    model,
    id,
    name,
    payload,
    notificationCenter,
    emit,
    handled,
    syncedAt,
  });
  return true;
};
