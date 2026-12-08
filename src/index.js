import Loco from "./loco.js";
import { Models } from "./models.js";
import { subscribe } from "./subscriptions.js";

const init = (opts) => {
  const models = Array.isArray(opts.models)
    ? Object.fromEntries(opts.models.map((m) => [m.getIdentity(), m]))
    : (opts.models ?? {});
  Object.assign(Models, models);
  const loco = new Loco(models);
  loco.init(opts);
  return loco;
};

export { init, subscribe };
