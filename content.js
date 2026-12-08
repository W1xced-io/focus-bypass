(() => {
  const pageOverride = function () {
    try {
    const realHiddenDesc = Object.getOwnPropertyDescriptor(Document.prototype, "hidden");
    const realVisDesc = Object.getOwnPropertyDescriptor(Document.prototype, "visibilityState");
    const realWebkitVisDesc = Object.getOwnPropertyDescriptor(Document.prototype, "webkitVisibilityState");
    const realHasFocus = Document.prototype.hasFocus;

    const pageReallyLeft = function () {
      try {
        if (realHiddenDesc && realHiddenDesc.get && realHiddenDesc.get.call(document)) return true;
      } catch (e) {}
      try {
        if (realVisDesc && realVisDesc.get && realVisDesc.get.call(document) !== "visible") return true;
      } catch (e) {}
      try {
        if (realWebkitVisDesc && realWebkitVisDesc.get && realWebkitVisDesc.get.call(document) !== "visible") return true;
      } catch (e) {}
      try {
        if (realHasFocus && realHasFocus.call(document) === false) return true;
      } catch (e) {}
      return false;
    };

    const nativeToString = Function.prototype.toString;
    const spoofed = new Map();
    const hookedToString = function toString() {
      if (spoofed.has(this)) return spoofed.get(this);
      return nativeToString.call(this);
    };
    spoofed.set(hookedToString, "function toString() { [native code] }");
    try {
      Object.defineProperty(Function.prototype, "toString", {
        value: hookedToString,
        writable: true,
        enumerable: false,
        configurable: true,
      });
    } catch (e) {
      try {
        Function.prototype.toString = hookedToString;
      } catch (e2) {}
    }

    const markNative = function (fn, nativeStr, name) {
      if (typeof fn !== "function") return fn;
      spoofed.set(fn, nativeStr);
      try {
        Object.defineProperty(fn, "name", { value: name, configurable: true });
      } catch (e) {}
      return fn;
    };

    const defineNativeGetter = function (target, prop, value, nativeName) {
      const getter = function () {
        return value;
      };
      markNative(getter, "function get " + nativeName + "() { [native code] }", nativeName);
      try {
        Object.defineProperty(target, prop, {
          get: getter,
          enumerable: true,
          configurable: true,
        });
      } catch (e) {}
    };

    defineNativeGetter(document, "hidden", false, "hidden");
    defineNativeGetter(document, "visibilityState", "visible", "visibilityState");
    defineNativeGetter(document, "webkitVisibilityState", "visible", "webkitVisibilityState");
    defineNativeGetter(Document.prototype, "hidden", false, "hidden");
    defineNativeGetter(Document.prototype, "visibilityState", "visible", "visibilityState");
    defineNativeGetter(Document.prototype, "webkitVisibilityState", "visible", "webkitVisibilityState");

    const fakeHasFocus = function hasFocus() {
      return true;
    };
    markNative(fakeHasFocus, "function hasFocus() { [native code] }", "hasFocus");
    try {
      Document.prototype.hasFocus = fakeHasFocus;
    } catch (e) {}
    try {
      Object.defineProperty(document, "hasFocus", {
        value: fakeHasFocus,
        writable: true,
        enumerable: true,
        configurable: true,
      });
    } catch (e) {}

    const swallow = function (e) {
      if (!e.isTrusted) return;
      if (e.type === "mouseout" || e.type === "pointerout") {
        if (!e.relatedTarget && !e.toElement) {
          e.stopImmediatePropagation();
          e.preventDefault();
        }
        return;
      }
      if (!pageReallyLeft()) return;
      if (
        e.type === "visibilitychange" ||
        e.type === "blur" ||
        e.type === "focusout" ||
        e.type === "pagehide" ||
        e.type === "freeze"
      ) {
        e.stopImmediatePropagation();
        e.preventDefault();
      }
    };

    const events = ["blur", "focusout", "visibilitychange", "pagehide", "freeze", "mouseout", "pointerout"];
    for (let i = 0; i < events.length; i++) {
      window.addEventListener(events[i], swallow, true);
      document.addEventListener(events[i], swallow, true);
    }
    } catch (err) {}
  };

  const injectIntoPage = function () {
    try {
      const script = document.createElement("script");
      script.textContent = "(" + pageOverride.toString() + ")();";
      const root = document.documentElement || document.head;
      if (root) {
        root.appendChild(script);
        if (script.parentNode) script.parentNode.removeChild(script);
        return true;
      }
    } catch (e) {}
    return false;
  };

  if (!injectIntoPage()) {
    const obs = new MutationObserver(function () {
      if (injectIntoPage()) obs.disconnect();
    });
    obs.observe(document, { childList: true, subtree: true });
  }

  try {
    const pageWindow = window.wrappedJSObject;
    if (pageWindow && pageWindow.document && pageWindow.Document) {
      const desc = {
        get: function () {
          return false;
        },
        configurable: true,
      };
      Object.defineProperty(pageWindow.document, "hidden", desc);
      Object.defineProperty(pageWindow.document, "visibilityState", {
        get: function () {
          return "visible";
        },
        configurable: true,
      });
      const fakeFocus = function () {
        return true;
      };
      pageWindow.document.hasFocus = fakeFocus;
      pageWindow.Document.prototype.hasFocus = fakeFocus;
    }
  } catch (e) {}

  const realHidden = Object.getOwnPropertyDescriptor(Document.prototype, "hidden");
  const realVisibilityState = Object.getOwnPropertyDescriptor(Document.prototype, "visibilityState");
  const realHasFocus = Document.prototype.hasFocus;

  const pageReallyLeft = () => {
    try {
      if (realHidden && realHidden.get && realHidden.get.call(document)) return true;
    } catch (e) {}
    try {
      if (realVisibilityState && realVisibilityState.get && realVisibilityState.get.call(document) !== "visible") return true;
    } catch (e) {}
    try {
      if (realHasFocus && realHasFocus.call(document) === false) return true;
    } catch (e) {}
    return false;
  };

  const defineGetter = (target, prop, value) => {
    try {
      Object.defineProperty(target, prop, {
        get: () => value,
        configurable: true,
      });
    } catch (e) {}
  };

  defineGetter(document, "hidden", false);
  defineGetter(document, "visibilityState", "visible");
  defineGetter(document, "webkitVisibilityState", "visible");
  defineGetter(Document.prototype, "hidden", false);
  defineGetter(Document.prototype, "visibilityState", "visible");
  defineGetter(Document.prototype, "webkitVisibilityState", "visible");

  try {
    Document.prototype.hasFocus = () => true;
  } catch (e) {}
  try {
    document.hasFocus = () => true;
  } catch (e) {}

  const swallow = (e) => {
    if (!e.isTrusted) return;
    if (e.type === "mouseout" || e.type === "pointerout") {
      if (!e.relatedTarget && !e.toElement) {
        e.stopImmediatePropagation();
        e.preventDefault();
      }
      return;
    }
    if (!pageReallyLeft()) return;
    if (
      e.type === "visibilitychange" ||
      e.type === "blur" ||
      e.type === "focusout" ||
      e.type === "pagehide" ||
      e.type === "freeze"
    ) {
      e.stopImmediatePropagation();
      e.preventDefault();
    }
  };

  const events = ["blur", "focusout", "visibilitychange", "pagehide", "freeze", "mouseout", "pointerout"];
  for (const type of events) {
    window.addEventListener(type, swallow, true);
    document.addEventListener(type, swallow, true);
  }
})();
