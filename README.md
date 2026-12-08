![logo](https://raw.githubusercontent.com/artofcodelabs/artofcodelabs.github.io/master/assets/ext/loco_logo_trans_sqr-300px.png)

# 🧐 What is Loco-JS?

**Loco-JS** is a front-end framework similar to [Stimulus](https://stimulusjs.org) in terms of not wanting to take over your entire front-end.
**Loco-JS** was originally designed in 2016, and it works in a more generically. **Loco-JS** teams up well with tools like [React](https://reactjs.org) or [Vue](https://reactjs.org) for crafting a view layer.

Architecturally - Loco-JS is a front-end part of the [**Loco**](http://github.com/locoframework) framework.

[**Loco-Rails**](http://github.com/locoframework/loco-rails) is a back-end part of the **Loco** framework, and it requires **Loco-JS** to work.

**Loco** framework is a concept that simplifies communication between front-end and back-end code. It can be implemented in any language or framework.
I am a Rails programmer. That's why I created **Loco** for **Rails**.

This is how it can be visualized:

```
Loco Framework
|
|--- Loco-Rails (back-end part)
|
|       Loco-Rails-Core (logical structure for JS to use with Loco-JS-Core)
|
|--- Loco-JS (front-end part)

        Loco-JS-Core (logical structure for JS)

        Loco-JS-Model (model part)

        Loco-JS-UI - connects models with UI elements
```


# ⛑ But how is Loco supposed to help?

* by providing a logical structure for a JavaScript code. You exactly know where to start looking for a JavaScript code that runs a current page ([**Loco-JS-Core**](https://github.com/locoframework/loco-js-core/))
* you have models that protect API endpoints from sending invalid data. They also facilitate fetching objects of a given type from the server ([**Loco-JS-Model**](https://github.com/locoframework/loco-js-model/))
* you can easily assign a model to a form enriching this form with fields' validation ([**Loco-JS-UI**](https://github.com/locoframework/loco-js-ui/))
* you can subscribe to a model or a collection of models on the front-end by passing a function. Front-end and back-end models can be connected. This function is called when a notification for a given model is sent on the server-side. (**Loco**)
* it allows sending messages over WebSockets in both directions with just a single line of code on each side (**Loco**)
* it respects permissions. You can filter out sent messages if a sender is not signed in as a given resource, _for example, a given admin or user_) (**Loco**)

# 🤝 Dependencies

🎊 Loco-JS has no dependencies. 🎉

If you want to send or receive messages over a WebSocket connection, you have to pair up Loco-JS with [Action Cable](https://www.npmjs.com/package/actioncable).

# 📥 Installation

```bash
$ npm install --save loco-js
```

Loco-JS is an ES module. To use it with a `<script>` tag, without a module bundler, load it as a module:

```html
<script type="module">
  import { init } from "/path/to/loco-js/dist/loco.mjs";
</script>
```

The bundle has no imports, so it also loads straight from a CDN, with no build step:

```html
<script type="module">
  import { init } from "https://cdn.jsdelivr.net/npm/loco-js@7/dist/loco.mjs";
</script>
```

# 🎬 Initialization

```javascript
// initializers/loco.js

import { init } from "loco-js";
import { createConsumer } from "@rails/actioncable";

import Coupon from "./models/Coupon";
import Unit from "./models/Coupon/Unit";           // nested model
import Admin from "./models/Admin";

Coupon.Unit = Unit;

const NotificationCenter = ({ type }) => {
  switch (type) {
    case "PING":
      // do something
      break;
  }
};

const loco = init({
  // (optional) Loco-JS uses Authorization header in all XHR requests if provided
  authorizationHeader: "Bearer XXX",

  // (optional) assign a consumer if you want to send and receive messages through WebSockets
  cable: createConsumer(),

  models: [Admin, Coupon],               // specifying models here is required
                                         // to receive messages sent from the server
                                         // and related to given models

  // (optional) assign a custom function to this property that will receive
  // notifications sent from the server
  notificationCenter: NotificationCenter,

  // the browser's app will start to receive notifications from
  // the server either via WebSockets or AJAX polling if a WebSocket connection
  // can't be established. Loco-JS can even switch between WebSockets and AJAX
  // polling depending on the momentary availability. This works if you use
  // Loco-JS with Loco-Rails.
  notifications: {
    enable: true,                        // (optional) true by default

    pollingTime: 3000,                   // (optional) 3000 ms by default (for AJAX polling)

    // display upcoming notifications in browser's console e.g. for debugging
    log: true,                           // (optional) false by default

    ssl: false,                          // (optional) your current protocol by default

    // location must be the same as where you mounted Loco-Rails in routes.rb
    location: "notification-center",     // (optional) 'notification-center' by default

    // max number of notifications fetched at once via ajax pooling
    // must be the same as notifications_size defined in initializers/loco.rb;
    // next batch of notifications will be fetched immediately after max size is reached
    size: 100,                           // (optional) 100 by default
  },

  // (optional) if provided - Loco-JS uses an absolute path
  // instead of a site-root-relative path in all XHR requests
  protocolWithHost: "https://example.com",

  // send and receive cookies by a CORS request
  cookiesByCORS: false  // (optional) false by default

  // (optional) this method is called at the end, after a given controller's
  // method has been called. You can use it to change some settings based on other conditions
  // e.g. polling interval: getWire().setPollingTime(1000);
  postInit: () => {}
});

export default loco;
```

# 👷🏻‍♂️ How does it work?

If you use Loco-JS along with Loco-Rails - after calling specified methods, Loco-JS tries to establish WebSocket connection with the server and is waiting for messages.

If WebSocket connection can't be established, Loco-JS starts periodically checking for new notifications via AJAX polling.

# 🏛 Structure

Loco-JS exports the following structure:

```javascript
export {
  init,
  subscribe,
};
```

A brief explanation of each element:

* **init** - a function used to initialize Loco-JS. It returns a Loco-JS instance which main methods are:
    * **emit** - sends messages over a WebSocket connection to the server
    * **getLine** - returns the working instance of the **Line** class responsible for sending and receiving messages over a WebSocket connection
    * **getWire** - returns the working instance of the **Wire** class responsible for fetching notifications from the server
    * **setAuthorizationHeader** - sets Authorization header which is sent over in all XHR requests
* **subscribe** - a function used to receive notifications when a given object or all objects of a given class are changed on the server-side


# 📡 Models

The model layer has been extracted to a separate [repository](https://github.com/locoframework/loco-js-model), and it can be used standalone as well.

Loco-JS doesn't depend on Loco-JS-Model. Any class can be passed to `init({ models })` if it has:

* `static identity` - the model's name, e.g. `"Coupon"`; it names the model when `models` is an array
* `static getIdentity()` - returns it
* `static getRemoteName()` - the name of the model on the server side, e.g. `"Coupon::Unit"`; this is how a notification finds its model
* nested models as static properties, e.g. `Coupon.Unit = Unit`

Records passed to `subscribe({ to })` need `getIdentity()` and an `id`. `loco.setAuthorizationHeader(val)` sets `authorizationHeader` on every model. Loco-JS-Model's `Models.Base` covers all of it. 🎁[**This repository**](https://github.com/artofcodelabs/front-end-boilerplate)🎁 may be a good starting point if you want to look at how to integrate [React](https://reactjs.org), [Redux](https://redux.js.org), and **Loco-JS-Model**.

## Nesting models 🏺

If you want to have two models with the same name or maybe you want to reflect a server architecture, you can nest models. But only one-level nesting is allowed.

```javascript
// models/Coupon/Unit.js

import { Models } from "loco-js-model";

class Unit extends Models.Base {
  static identity = "Coupon.Unit";

  static remoteName = "Coupon::Unit"; // the name of the corresponding model
                                      // on the server side (Ruby syntax)

  static resources = {
    // ...
  };

  static attributes = {
    // ...
  };
}

export default Unit;
```

Revisit *Initialization* to see how to connect both models and pass to `init()` function.
Loco-JS will be able to find the correct model in this situation when you send a notification for the given model on the server-side.

# 🔌 The subscribe function

This function allows subscribing to a given object or a class of objects by passing a function. Front-end and back-end models can be connected. This function is called when a notification for a given model is sent on the server-side.

*Example:*

```javascript
// views/user/rooms/List.js

import { subscribe } from "loco-js";

import Room from "models/Room";

const memberJoined = roomId => {
  const node = membersNode(roomId);
  node.textContent = parseInt(node.text()) + 1;
};

const memberLeft = roomId => {
  const node = membersNode(roomId);
  node.textContent = parseInt(node.text()) - 1;
};

const membersNode = roomId => {
  document.querySelector(`#room_${roomId} td.members`);
};

const renderRoom = room => {
  `
  <tr id='room_${room.id}'>
    ...
  </tr>
  `;
};

const receivedMessage = (type, data) => {
  switch (type) {
    case "Room member_joined":
      memberJoined(data.room_id);
      break;
    case "Room member_left":
      memberLeft(data.room_id);
      break;
    case "Room created": {
      document
        .getElementById("rooms_list")
        .insertAdjacentHTML("beforeend", renderRoom(data.room));
      break;
    }
    case "Room destroyed": {
      const roomNode = document.getElementById(`room_${data.room_id}`);
      roomNode.parentNode.removeChild(roomNode);
    }
  }
};

export default function() {
  subscribe({ to: Room, with: receivedMessage });
}
```

`subscribe` returns a function that can be called if you want to **unsubscribe**.

If you use Loco-Rails on the back-end and send notification for a given instance of `Room` model, like:

```ruby
# you can do it anywhere, in Rails Console for example
include Loco::Emitter

emit @room, :created, data: { room: { id: @room.id, name: @room.name } }
```

On the front-end side:

1. Loco-JS receives a notification in the following format `["Room", 123, "created", { room: { id: 123, name: "Room #123" } }]`
2. `receivedMessage` method is called with `"Room created"` and `{ room: { id: 123, name: "Room #123" } }` as arguments

The example above shows subscribing to all instances of the given class by passing a model class name (`Room`). It may be useful, for example, if you want to be notified when an object is created on the server-side. The front-end equivalent (Loco-JS-Model) does not exist yet, so you have to subscribe to the whole model class.

A function that receives notifications (`receivedMessage` in this case) gets the first argument in the form of `"${model class name} ${notification name}"` if you subscribe to the whole class of objects. This function receives the first argument in the form of only the `"${notification name}"` if you subscribe to a model instance.

From the internal point of view, the `subscribe` function cares only about an instance's `getIdentity()` and its **ID**. So it does not have to be a "real" model instance, you can pass a shallow object like `subscribe({ to: new User({ id: data.id }), with: receivedMessage })` if you want to subscribe to the instance of User with a given ID.

All notifications are also sent to the `notificationCenter` (see *Receiving messages* section).

# 📩 Receiving messages

Every time the back-end sends a message to the front-end over a WebSocket connection like this:

```ruby
include Loco::Emitter

# emit_to method emits a message over a WebSocket connection
# to all Hub members in this example
# Hub is a Loco-Rails concept that matches to a virtual room where you can add/remove members
emit_to Hub.get('chat_room_1'),
        type: 'NEW_MESSAGE',
        message: 'Hello chat members!',
        author: 'Mr. Admin'
```

a custom function is called that must be assigned to the `notificationCenter` property during initialization if you want to receive messages from the server.

```javascript
import { init } from "loco-js";
import { createConsumer } from "@rails/actioncable";

import NotificationCenter from "services/NotificationCenter";

init({
  // ...
  cable: createConsumer(),
  notificationCenter: NotificationCenter,
  // ...
});
```

```javascript
// services/NotificationCenter.js

import loco from "initializers/loco.js";

import { addArticles } from "actions";
import store from "store";

import Article from "models/Article";

// TODO: replace getEnv() and controllers
const getCallbackForReceivedMessage = () => {
  const nullCallback = () => {};
  // break if current namespace controller is not UserController
  if (loco.getEnv().namespaceController.constructor !== UserController)
    return nullCallback;
  if (loco.getEnv().controller.constructor !== RoomsController) return nullCallback;
  // break if current action is not "show"
  if (loco.getEnv().action !== "show") return nullCallback;
  return loco.getEnv().controller.callbacks["receivedMessage"];
};

const articleCreated = async ({ id }) => {
  if (loco.getEnv().namespaceController.constructor !== UserController) return;
  const article = await Article.find({ id, abbr: true });
  store.dispatch(addArticles([article]));
};

export default data => {
  switch (data.type) {
    case "NEW_MESSAGE":
      getCallbackForReceivedMessage()(data.message, data.author);
      break;
    case "Article created":
      articleCreated(data.payload);
      break;
  }
};
```

Sending and receiving messages over a WebSocket connection only works if you use Loco-Rails on the back-end, and it requires [Action Cable](https://www.npmjs.com/package/actioncable) as a front-end dependency. It can be skipped if you are not interested in WebSocket communication.
Internally, Loco-JS uses an instance of a class called `Line` for sending and receiving messages over a WebSocket connection. You can fetch this instance using the `getLine` function. But there is rarely a need for this.

Loco-Rails can also send notifications assigned to a given model instance. These notifications are typically delivered to Loco-JS via Ajax Polling or a WebSocket connection if it's established. They end up in the `notificationCenter` too. The `type` property of these notification consists of the name of the model and a notification's name _(e.g. "Article created")_. The class responsible for fetching this type of notifications is called `Wire`. On the back-end side, notifications assigned to a model instance can be sent using the `emit` method.

```ruby
include Loco::Emitter

emit(@article, :created, for: current_user)
```

If you are interested in receiving _"system"_ notifications about the WebSocket connection lifecycle: `connected` / `disconnected` / `rejected`, look at the `loco` property of a notification.

`{ loco: "gap" }` means the client was offline longer than loco-rails keeps notifications (`c.notifications_retention`).
Some may have been deleted before it fetched them.
It arrives once the client has caught up.
Reload what the page shows from the server:

```javascript
notificationCenter: (notification) => {
  if (notification.loco === "gap") location.reload();
},
```

### Reconnecting

You can drop and re-establish the WebSocket connection programmatically, e.g. on sign-out / sign-in:

```javascript
import loco from "initializers/loco.js";

const line = loco.getLine();

line.disconnect(); // closes the WebSocket, Wire falls back to AJAX polling
line.disconnect({ all: true }); // closes the WebSocket without falling back to polling
line.connect(); // re-opens the WebSocket, Wire stops polling once it's up
```

### Replaying after a snapshot

A page rendered by the server is only correct as of the moment it was rendered.
When a client-side store loads records from it (hydration), it replaces what the store held, so a notification handled while the page was on its way is lost.
`replaySince(asOf)` sends those notifications to `notificationCenter` again.

loco-rails' `loco_model_records` helper renders the snapshot with its `data-as-of`:

```html
<script type="application/json" data-model="Article" data-as-of="2026-09-14T04:20:50.577026Z">[{"id":1,"title":"Hello"}]</script>
```

With [Simplicit](https://github.com/artofcodelabs/simplicit), call it from `onHydrate`, which runs after the records are loaded:

```javascript
import { start } from "simplicit";
import loco from "initializers/loco.js";

start({
  models: [Article],
  onHydrate: (asOf) => loco.replaySince(asOf),
});
```

* `asOf` is the snapshot's `data-as-of`. loco-rails stamps it on the same clock as `loco.synced_at`, shifted by the same overlap, so pass it as-is
* every notification handled at or after `asOf` is re-delivered. The check is inclusive, so one the snapshot already had may come again
* ⚠️ handlers must be safe to run twice: assign the absolute values the server sent (`commentsCount: payload.comments_count`), never add to the current one (`commentsCount + 1`)
* only notifications about a record (with `obj_class`, e.g. `"Article updated"`) are replayed. A message without a record, like a chat message or a ping, is not state, and sending it again would show it twice
* replayed notifications go to `notificationCenter` only, not to `subscribe` callbacks
* each `Loco` instance keeps its own last 1000 notifications. Older ones can't be replayed
* it returns the number of notifications replayed, or `0` when notifications are disabled or `asOf` can't be parsed

## Wire 🚠

An instance of this class works internally and is responsible for fetching notifications. You can fetch this instance using `getWire` function.
`Wire` class's constructor takes an object whose many properties have been described in the *Initialization* section (look at the `notifications` property).

💥 In normal conditions, Wire checks and fetches notifications via AJAX polling. But if you have an established WebSocket connection, it stops polling and waits for notifications, transmitted through WebSockets. These notifications are sent using the `emit` method on the server-side.
In case of losing the WebSocket connection, it can automatically switch to AJAX polling.

Useful accessors and methods:

* `wire.token = token` - when a token is set, it is automatically appended to the requests that fetch notifications. So it allows you to fetch notifications assigned to a given token. It is useful when you want to send a notification, on the back-end, to a user that is not authenticated in the system _(e.g., you want to notify a user that has confirmed his email address successfully via clicking on a link and is now able to sign in)_

```javascript
import loco from "initializers/loco.js";

const wire = loco.getWire();

wire.token = "foobarbaz";
```

On the back-end, you can send notifications for a given token now.

```ruby
include Loco::Emitter

emit Coupon.last, :updated, { data: { foo: 'bar' }, for: 'foobarbaz' }
```

* `setPollingTime(value)` - this method changes the time interval of fetching notifications from the server via AJAX polling if you don't have a WebSocket connection. It accepts values in milliseconds (default is 3000)

# 🚚 Sending messages

You can send messages over WebSocket connection after initializing Loco-JS properly (see _Initialization_ and _Receiving messages_ sections).

```javascript
import loco from "initializers/loco.js";

loco.emit({ type: "PING", user_id: 123 });
```

To see how to receive messages on the back-end, look at the [Loco-Rails documentation](https://github.com/locoframework/loco-rails#notification-center).


# 👩🏽‍🔬 Tests

```bash
$ npm run test
```

The tests don't need Loco-JS-Model. The playground (`npm start`) does: it loads the build of a Loco-JS-Model checkout next to this one (`../loco-js-model`, after `npm run build` there).

# 📈 Changelog

## Major releases 🎙

### 7.0 _(2026-04-XX)_

* [fix] `getLine` returns the working instance of the Line class
* [feature] ability to specify custom `wsClient` instead of consumer (`cable`) during initialization
* [feature] models can be specified as an array (e.g. `models: [Admin, Coupon]`) in addition to an object
* **Breaking:** `disconnectedForTooLong` and `allowedDisconnectionTime` removed — they timed failed polls, not lost notifications.
  Handle `{ loco: "gap" }` in `notificationCenter` instead.
  loco-rails sends it when the client was offline longer than `c.notifications_retention`
* a ping moves the sync point too, so an idle client isn't mistaken for one offline
* until a fetch comes back short, neither a ping nor a WebSocket notification moves the sync point, and polling keeps retrying.
  A failed catch-up after reconnecting no longer skips what it missed
* a record subject's id is merged into the handler's `payload` on the client (`obj_id` → `payload.id`); loco-rails no longer sends it twice
* a WebSocket notification moves the sync point to the server's `loco.synced_at`, which already trails the real moment by loco-rails' fetch overlap
* [feature] `loco.replaySince(asOf)` sends record notifications again after a server-rendered snapshot replaced them (see _Replaying after a snapshot_)
* `replaySince` compares `loco.synced_at` with the snapshot's `data-as-of`; loco-rails shifts both by the same overlap, so the client does no time arithmetic
* the idempotency-key memory grows from 100 to 1000 to absorb the repeats the overlap re-sends
* one wire format for every notification, over WebSocket and polling: `{ loco: { idempotency_key, synced_at }, type, payload, obj_class, obj_id }`; the polling response is `{ notifications, synced_at }`; `notificationCenter` always receives `{ type, payload }` — loco-rails requires every message to be named (requires loco-rails >= 7.0)
* [fix] `getLine().connect()` after `disconnect()` reuses the Action Cable subscription instead of adding another, which delivered every message once per reconnect
* [fix] `getWire().connect()` stops the polling timer it replaces
* **Breaking:** `connectWithModel` removed. `init({ models })` is all a model needs to receive notifications,
  and `subscribe` keeps its own registry (loco-js-model >= 3.0 no longer has one).
  A model only has to answer `getIdentity()` and `getRemoteName()`, so any model layer works

### 6.0  _(2022-02-03)_

* an ability to create more instances of `Loco` that can point to backends located on different domains
* `init` function returns a `Loco` instance with new methods
* exports have changed
* `emit` messages via `Loco` instance method
* `authorizationHeader` and `disconnectedForTooLong` are new `init` function params

### 5.0  _(2020-12-22)_

* notifications are enabled by default
* custom controllers and models are passed to Loco-JS during the initialization
* Loco-JS does not process the same notification more times (an idempotency key is included)

### 4.1  _(2020-09-06)_

* Ability to receive & send cookies by a CORS request

### 4.0 _(2020-07-23)_

* Code has been extracted to Loco-JS-Core and Loco-JS-UI
* the `notificationCenter` is more powerful and receives all messages
* **Breaking changes**:
    * `Channels`, `Deps`, `Helpers`, `Line`, `Loco`, `Mix`, `Mixins`, `Presenters`, `Services`, `UI`, `Utils`, `Views`, `Wire` are no longer exported
    * use `emit()` instead of `Env.loco.emit()`
    * you have to import `helpers` and use `helpers.params` instead of `this.params` in controllers
    * an initialization with `init` method
    * use `subscribe` instead of `connectWith`

### 3.2

* loco-js-model ver. 0.3

### 3.1

* Static methods in controllers are also called

### 3.0

* Relying on `App` global variable has been removed
* Static `receivedSignal` is supported

### 2.1

* No need to assign to the `App` global variable

### 2.0

* Architectural changes (Webpack, ES6 modules etc.)

### 1.5

* Loco-JS dropped the dependency on jQuery. So it has no external dependencies officially 🎉

### 1.3

* Line

Informations about all releases are published on [Twitter](https://twitter.com/artofcode_co)

# 📜 License

Loco-JS is released under the [MIT License](https://opensource.org/licenses/MIT).

# 👨‍🏭 Author

Zbigniew Humeniuk from [Art of Code](http://artofcode.co)
