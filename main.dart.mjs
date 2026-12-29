// Compiles a dart2wasm-generated main module from `source` which can then
// be instantiated via the `instantiate` method.
//
// `source` needs to be a `Response` object (or promise thereof) e.g. created
// via the `fetch()` JS API.
export async function compileStreaming(source) {
  const builtins = {builtins: ['js-string']};
  return new CompiledApp(
      await WebAssembly.compileStreaming(source, builtins), builtins);
}

// Compiles a dart2wasm-generated wasm module from `bytes` which is then
// instantiable via the `instantiate` method.
export async function compile(bytes) {
  const builtins = {builtins: ['js-string']};
  return new CompiledApp(await WebAssembly.compile(bytes, builtins), builtins);
}

class CompiledApp {
  constructor(module, builtins) {
    this.module = module;
    this.builtins = builtins;
  }

  // The second argument is an options object containing:
  // `loadDeferredModules` is a JS function that takes an array of module names
  //   matching wasm files produced by the dart2wasm compiler. It also takes a
  //   callback that should be invoked for each loaded module with 2 arguments:
  //   (1) the module name, (2) the loaded module in a format supported by
  //   `WebAssembly.compile` or `WebAssembly.compileStreaming`. The callback
  //   returns a Promise that resolves when the module is instantiated.
  //   loadDeferredModules should return a Promise that resolves when all the
  //   modules have been loaded and the callback promises have resolved.
  // `loadDeferredId` is a JS function that takes load ID produced by the
  //   compiler when the `use-load-ids` option is passed. Each load ID maps to
  //   one or more wasm files as specified in the emitted JSON file. It also
  //   takes a callback that should be invoked for each loaded module with 2
  //   arguments: (1) the module name, (2) the loaded module in a format
  //   supported by `WebAssembly.compile` or `WebAssembly.compileStreaming`.
  //   The callback returns a Promise that resolves when the module is
  //   instantiated.
  //   loadDeferredId should return a Promise that resolves when all the
  //   modules have been loaded and the callback promises have resolved.
  async instantiate(additionalImports, {loadDeferredModules, loadDeferredId} = {}) {
    let dartInstance;

    // Prints to the console
    function printToConsole(value) {
      if (typeof dartPrint == "function") {
        dartPrint(value);
        return;
      }
      if (typeof console == "object" && typeof console.log != "undefined") {
        console.log(value);
        return;
      }
      if (typeof print == "function") {
        print(value);
        return;
      }

      throw "Unable to print message: " + value;
    }

    // A special symbol attached to functions that wrap Dart functions.
    const jsWrappedDartFunctionSymbol = Symbol("JSWrappedDartFunction");

    function finalizeWrapper(dartFunction, wrapped) {
      wrapped.dartFunction = dartFunction;
      wrapped[jsWrappedDartFunctionSymbol] = true;
      return wrapped;
    }

    // Imports
    const dart2wasm = {
            AB: x0 => new Int16Array(x0),
      AC: (o, start, length) => new Uint8Array(o.buffer, o.byteOffset + start, length),
      AD: x0 => x0.getBoundingClientRect(),
      AE: x0 => x0.matches,
      AF: (x0,x1) => x0[x1],
      AG: x0 => x0.maxHeight,
      AH: x0 => x0.clipboard,
      AI: (x0,x1) => { x0.disabled = x1 },
      AJ: (x0,x1) => x0.getModifierState(x1),
      AK: (x0,x1) => x0.removeItem(x1),
      AL: (x0,x1) => { x0.type = x1 },
      AM: (x0,x1) => { x0.currentTime = x1 },
      B: s => printToConsole(s),
      BB: x0 => new Uint16Array(x0),
      BC: (o, start, length) => new Int8Array(o.buffer, o.byteOffset + start, length),
      BD: (ms, c) =>
      setTimeout(() => dartInstance.exports.$invokeCallback(c),ms),
      BE: o => typeof o === 'function' && o[jsWrappedDartFunctionSymbol] === true,
      BF: x0 => x0.length,
      BG: x0 => x0.maxWidth,
      BH: (x0,x1) => x0.writeText(x1),
      BI: (x0,x1) => { x0.scrollLeft = x1 },
      BJ: x0 => x0.metaKey,
      BK: x0 => x0.deviceId,
      BL: (x0,x1) => { x0.defer = x1 },
      BM: (x0,x1) => { x0.value = x1 },
      C: Function.prototype.call.bind(Number.prototype.toString),
      CB: x0 => new Int32Array(x0),
      CC: (x0,x1) => x0.querySelector(x1),
      CD: s => new Date(s * 1000).getTimezoneOffset() * 60,
      CE: f => f.dartFunction,
      CF: (x0,x1) => x0.exec(x1),
      CG: x0 => x0.minHeight,
      CH: x0 => x0.unlock(),
      CI: (x0,x1) => { x0.spellcheck = x1 },
      CJ: x0 => x0.altKey,
      CK: x0 => x0.getCapabilities(),
      CL: (x0,x1) => { x0.async = x1 },
      CM: x0 => x0.gain,
      D: Function.prototype.call.bind(BigInt.prototype.toString),
      DB: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const getValue = dartInstance.exports.$wasmI32ArrayGet;
        for (let i = 0; i < length; i++) {
          jsArray[jsArrayOffset + i] = getValue(wasmArray, wasmArrayOffset + i);
        }
      },
      DC: (x0,x1) => x0.item(x1),
      DD: Date.now,
      DE: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      DF: x0 => x0.flags,
      DG: x0 => x0.minWidth,
      DH: (x0,x1) => x0.lock(x1),
      DI: (x0,x1) => { x0.disabled = x1 },
      DJ: x0 => x0.ctrlKey,
      DK: () => ({}),
      DL: (x0,x1) => { x0.id = x1 },
      DM: x0 => x0.resume(),
      E: (exn) => {
        let stackString = exn.toString();
        let frames = stackString.split('\n');
        let drop = 4;
        if (frames[0].startsWith('Error')) {
            drop += 1;
        }
        return frames.slice(drop).join('\n');
      },
      EB: x0 => new Uint32Array(x0),
      EC: x0 => x0.length,
      ED: (handle) => clearTimeout(handle),
      EE: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1) { return wasmFunction(f,arguments.length,x0,x1) }),
      EF: (s, m) => {
        try {
          return new RegExp(s, m);
        } catch (e) {
          return String(e);
        }
      },
      EG: (x0,x1) => x0.removeProperty(x1),
      EH: x0 => x0.orientation,
      EI: (a, i) => a.splice(i, 1),
      EJ: x0 => x0.isComposing,
      EK: (x0,x1) => x0.applyConstraints(x1),
      EL: x0 => x0.videoHeight,
      EM: x0 => x0.state,
      F: () => new Error().stack,
      FB: x0 => new Float32Array(x0),
      FC: (x0,x1) => x0.querySelectorAll(x1),
      FD: (x0,x1) => x0.closest(x1),
      FE: (p, s, f) => p.then(s, (e) => f(e, e === undefined)),
      FF: o => o instanceof RegExp,
      FG: (x0,x1) => x0.add(x1),
      FH: (x0,x1) => x0.querySelector(x1),
      FI: a => a.pop(),
      FJ: x0 => x0.code,
      FK: (x0,x1) => { x0.whiteBalanceMode = x1 },
      FL: x0 => x0.videoWidth,
      FM: () => new AudioContext(),
      G: s => JSON.stringify(s),
      GB: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const getValue = dartInstance.exports.$wasmF32ArrayGet;
        for (let i = 0; i < length; i++) {
          jsArray[jsArrayOffset + i] = getValue(wasmArray, wasmArrayOffset + i);
        }
      },
      GC: (x0,x1) => x0.getAttribute(x1),
      GD: x0 => x0.bottom,
      GE: (o, i) => o[i],
      GF: (a, s) => a.join(s),
      GG: x0 => x0.data,
      GH: (x0,x1) => { x0.title = x1 },
      GI: (map, o, v) => map.set(o, v),
      GJ: x0 => x0.repeat,
      GK: x0 => x0.whiteBalanceMode,
      GL: x0 => x0.stream,
      GM: (x0,x1) => x0.createMediaElementSource(x1),
      H: Function.prototype.call.bind(Number.prototype.toString),
      HB: x0 => new Float64Array(x0),
      HC: x0 => x0.remove(),
      HD: x0 => x0.top,
      HE: o => o.length,
      HF: (x0,x1) => x0.error(x1),
      HG: (x0,x1) => { x0.scrollTop = x1 },
      HH: (x0,x1) => x0.vibrate(x1),
      HI: (map, o) => map.get(o),
      HJ: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      HK: (x0,x1) => { x0.exposureMode = x1 },
      HL: x0 => x0.play(),
      HM: x0 => x0.createGain(),
      I: Function.prototype.call.bind(String.prototype.indexOf),
      IB: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const getValue = dartInstance.exports.$wasmF64ArrayGet;
        for (let i = 0; i < length; i++) {
          jsArray[jsArrayOffset + i] = getValue(wasmArray, wasmArrayOffset + i);
        }
      },
      IC: (x0,x1) => x0.appendChild(x1),
      ID: x0 => x0.right,
      IE: o => {
        if (o === undefined) return 1;
        var type = typeof o;
        if (type === 'boolean') return 2;
        if (type === 'number') return 3;
        if (type === 'string') return 4;
        if (o instanceof Array) return 5;
        if (ArrayBuffer.isView(o)) {
          if (o instanceof Int8Array) return 6;
          if (o instanceof Uint8Array) return 7;
          if (o instanceof Uint8ClampedArray) return 8;
          if (o instanceof Int16Array) return 9;
          if (o instanceof Uint16Array) return 10;
          if (o instanceof Int32Array) return 11;
          if (o instanceof Uint32Array) return 12;
          if (o instanceof Float32Array) return 13;
          if (o instanceof Float64Array) return 14;
          if (o instanceof DataView) return 15;
        }
        if (o instanceof ArrayBuffer) return 16;
        // Feature check for `SharedArrayBuffer` before doing a type-check.
        if (globalThis.SharedArrayBuffer !== undefined &&
            o instanceof SharedArrayBuffer) {
            return 17;
        }
        if (o instanceof Promise) return 18;
        return 19;
      },
      IF: () => globalThis.console,
      IG: (x0,x1,x2) => x0.setSelectionRange(x1,x2),
      IH: x0 => x0.arrayBuffer(),
      II: () => new WeakMap(),
      IJ: x0 => x0.userAgent,
      IK: x0 => x0.exposureMode,
      IL: x0 => x0.paused,
      IM: x0 => x0.createStereoPanner(),
      J: (s, p, i) => s.lastIndexOf(p, i),
      JB: x0 => new ArrayBuffer(x0),
      JC: (x0,x1) => x0.append(x1),
      JD: x0 => x0.left,
      JE: x0 => x0.language,
      JF: s => s.trimRight(),
      JG: (x0,x1) => { x0.value = x1 },
      JH: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof ArrayBuffer) return 1;
        if (globalThis.SharedArrayBuffer !== undefined &&
            o instanceof SharedArrayBuffer) {
          return 2;
        }
        return 3;
      },
      JI: x0 => new WeakRef(x0),
      JJ: x0 => x0.navigator,
      JK: (x0,x1) => { x0.focusMode = x1 },
      JL: (x0,x1,x2,x3) => x0.drawImage(x1,x2,x3),
      JM: (x0,x1) => x0.connect(x1),
      K: (exn) => {
        if (exn instanceof Error) {
          return exn.stack;
        } else {
          return null;
        }
      },
      KB: (x0,x1,x2) => new Uint8Array(x0,x1,x2),
      KC: (x0,x1,x2,x3) => x0.setProperty(x1,x2,x3),
      KD: x0 => x0.clientY,
      KE: (x0,x1,x2,x3) => x0.register(x1,x2,x3),
      KF: x0 => x0.blur(),
      KG: (x0,x1,x2) => x0.setSelectionRange(x1,x2),
      KH: x0 => x0.status,
      KI: x0 => x0.deref(),
      KJ: () => globalThis.window,
      KK: x0 => x0.focusMode,
      KL: (x0,x1,x2,x3,x4) => x0.getImageData(x1,x2,x3,x4),
      KM: x0 => x0.load(),
      L: o => o === undefined,
      LB: (x0,x1,x2) => new DataView(x0,x1,x2),
      LC: x0 => x0.style,
      LD: x0 => x0.clientX,
      LE: () => globalThis.window.FinalizationRegistry,
      LF: x0 => x0.button,
      LG: (x0,x1) => { x0.value = x1 },
      LH: (x0,x1) => x0.fetch(x1),
      LI: () => globalThis.WeakRef,
      LJ: (x0,x1) => x0.getItem(x1),
      LK: x0 => x0.enumerateDevices(),
      LL: (x0,x1,x2) => x0.readBarcodes(x1,x2),
      LM: x0 => x0.destination,
      M: o => String(o),
      MB: (o, p) => o[p],
      MC: x0 => x0.debugShowSemanticsNodes,
      MD: x0 => x0.changedTouches,
      ME: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      MF: x0 => x0.innerHeight,
      MG: x0 => x0.index,
      MH: x0 => x0.content,
      MI: (o, offsetInBytes, lengthInBytes) => {
        var dst = new ArrayBuffer(lengthInBytes);
        new Uint8Array(dst).set(new Uint8Array(o, offsetInBytes, lengthInBytes));
        return new DataView(dst);
      },
      MJ: x0 => x0.localStorage,
      MK: x0 => x0.deviceId,
      ML: x0 => x0.text,
      MM: x0 => x0.code,
      N: (c) =>
      queueMicrotask(() => dartInstance.exports.$invokeCallback(c)),
      NB: (o) => new DataView(o.buffer, o.byteOffset, o.byteLength),
      NC: o => o,
      ND: x0 => x0.offsetY,
      NE: x0 => new window.FinalizationRegistry(x0),
      NF: x0 => x0.innerWidth,
      NG: x0 => x0.unicode,
      NH: x0 => x0.document,
      NI: (a, s, e) => a.slice(s, e),
      NJ: (x0,x1) => x0.key(x1),
      NK: x0 => x0.kind,
      NL: x0 => x0.format,
      NM: x0 => x0.message,
      O: (x0,x1) => x0.didCreateEngineInitializer(x1),
      OB: Function.prototype.call.bind(Object.getOwnPropertyDescriptor(DataView.prototype, 'byteLength').get),
      OC: o => {
        if (o === undefined || o === null) return 0;
        if (typeof o === 'boolean') return 1;
        return 2;
      },
      OD: x0 => x0.offsetX,
      OE: (x0,x1) => x0.unregister(x1),
      OF: x0 => x0.height,
      OG: (x0,x1) => { x0.lastIndex = x1 },
      OH: () => typeof dartUseDateNowForTicks !== "undefined",
      OI: x0 => x0.pop(),
      OJ: x0 => x0.length,
      OK: x0 => x0.mediaDevices,
      OL: x0 => x0.bytes,
      OM: x0 => x0.error,
      P: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      PB: o => o.byteOffset,
      PC: (x0,x1) => x0.warn(x1),
      PD: x0 => x0.type,
      PE: (x0,x1) => x0.contains(x1),
      PF: x0 => x0.width,
      PG: x0 => x0.dotAll,
      PH: () => Date.now(),
      PI: x0 => globalThis.bloopShowAdsgramAd(x0),
      PJ: (x0,x1,x2) => x0.setItem(x1,x2),
      PK: x0 => x0.facingMode,
      PL: x0 => x0.y,
      PM: x0 => x0.duration,
      Q: (wasmFunction,f) => finalizeWrapper(f, function() { return wasmFunction(f,arguments.length) }),
      QB: o => o.buffer,
      QC: x0 => x0.console,
      QD: x0 => x0.maxTouchPoints,
      QE: (s) => +s,
      QF: x0 => x0.clientHeight,
      QG: x0 => x0.ignoreCase,
      QH: () => 1000 * performance.now(),
      QI: (x0,x1) => globalThis.bloopShareToTelegram(x0,x1),
      QJ: (x0,x1) => x0.canShare(x1),
      QK: x0 => x0.mediaDevices,
      QL: x0 => x0.x,
      QM: (x0,x1,x2,x3) => x0.addEventListener(x1,x2,x3),
      R: (x0,x1) => ({initializeEngine: x0,autoStart: x1}),
      RB: Function.prototype.call.bind(DataView.prototype.getUint8),
      RC: () => globalThis.window,
      RD: x0 => x0.platform,
      RE: s => {
        if (!/^\s*[+-]?(?:Infinity|NaN|(?:\.\d+|\d+(?:\.\d*)?)(?:[eE][+-]?\d+)?)\s*$/.test(s)) {
          return NaN;
        }
        return parseFloat(s);
      },
      RF: x0 => x0.clientWidth,
      RG: x0 => x0.multiline,
      RH: x0 => new Uint8Array(x0),
      RI: x0 => x0.abort(),
      RJ: (x0,x1) => x0.share(x1),
      RK: () => globalThis.BarcodeDetector.getSupportedFormats(),
      RL: x0 => x0.bottomLeft,
      RM: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      S: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1) { return wasmFunction(f,arguments.length,x0,x1) }),
      SB: (b, o) => new DataView(b, o),
      SC: (o, c) => o instanceof c,
      SD: x0 => x0.body,
      SE: s => s.trim(),
      SF: (x0,x1) => { x0.content = x1 },
      SG: s => {
        if (/[[\]{}()*+?.\\^$|]/.test(s)) {
            s = s.replace(/[[\]{}()*+?.\\^$|]/g, '\\$&');
        }
        return s;
      },
      SH: (x0,x1,x2) => x0.slice(x1,x2),
      SI: () => new AbortController(),
      SJ: x0 => x0.message,
      SK: (x0,x1) => x0.call(x1),
      SL: x0 => x0.bottomRight,
      SM: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      T: x0 => new Promise(x0),
      TB: (b, o, l) => new DataView(b, o, l),
      TC: (string, token) => string.split(token),
      TD: () => globalThis.document,
      TE: x0 => x0.classList,
      TF: (x0,x1) => { x0.name = x1 },
      TG: x0 => x0.value,
      TH: (x0,x1) => x0.decode(x1),
      TI: (x0,x1,x2,x3,x4,x5) => ({method: x0,headers: x1,body: x2,credentials: x3,redirect: x4,signal: x5}),
      TJ: (x0,x1,x2,x3) => x0.open(x1,x2,x3),
      TK: x0 => x0.reset,
      TL: x0 => x0.topRight,
      TM: (x0,x1) => { x0.playbackRate = x1 },
      U: (x0,x1,x2) => x0.call(x1,x2),
      UB: Function.prototype.call.bind(DataView.prototype.getFloat64),
      UC: o => o instanceof Array,
      UD: (x0,x1,x2) => x0.addEventListener(x1,x2),
      UE: x0 => x0.preventDefault(),
      UF: x0 => x0.head,
      UG: x0 => x0.selectionDirection,
      UH: (x0,x1) => x0.adoptText(x1),
      UI: (x0,x1) => globalThis.fetch(x0,x1),
      UJ: (x0,x1) => ({files: x0,text: x1}),
      UK: x0 => x0.stopContinuousDecode,
      UL: x0 => x0.topLeft,
      UM: (x0,x1) => { x0.crossOrigin = x1 },
      V: (constructor, args) => {
        const factoryFunction = constructor.bind.apply(
            constructor, [null, ...args]);
        return new factoryFunction();
      },
      VB: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof Float64Array) return 1;
        return 2;
      },
      VC: (a, i) => a[i],
      VD: x0 => x0.hasFocus(),
      VE: x0 => x0.parent,
      VF: (x0,x1) => x0.removeChild(x1),
      VG: x0 => x0.selectionStart,
      VH: x0 => x0.first(),
      VI: (x0,x1) => x0.get(x1),
      VJ: x0 => ({files: x0}),
      VK: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1) { return wasmFunction(f,arguments.length,x0,x1) }),
      VL: x0 => x0.position,
      VM: (x0,x1) => { x0.preload = x1 },
      W: x0 => new Array(x0),
      WB: Function.prototype.call.bind(DataView.prototype.setFloat64),
      WC: a => a.length,
      WD: x0 => x0.relatedTarget,
      WE: x0 => x0.timeStamp,
      WF: x0 => x0.firstChild,
      WG: x0 => x0.selectionEnd,
      WH: x0 => x0.next(),
      WI: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1,x2) { return wasmFunction(f,arguments.length,x0,x1,x2) }),
      WJ: x0 => ({text: x0}),
      WK: (x0,x1,x2,x3) => x0.call(x1,x2,x3),
      WL: x0 => x0.isValid,
      WM: x0 => x0.length,
      X: o => [o],
      XB: (t, s) => t.set(s),
      XC: x0 => x0.userAgent,
      XD: x0 => x0.shiftKey,
      XE: (x0,x1) => x0.hasAttribute(x1),
      XF: x0 => x0.viewConstraints,
      XG: x0 => x0.value,
      XH: x0 => x0.current(),
      XI: (x0,x1) => x0.forEach(x1),
      XJ: x0 => x0.getTracks(),
      XK: x0 => x0.text,
      XL: (x0,x1,x2,x3) => ({formats: x0,tryHarder: x1,tryRotate: x2,tryInvert: x3}),
      XM: x0 => x0.getReader(),
      Y: (o0, o1) => [o0, o1],
      YB: Function.prototype.call.bind(DataView.prototype.setFloat32),
      YC: x0 => x0.navigator,
      YD: (decoder, codeUnits) => decoder.decode(codeUnits),
      YE: x0 => x0.buttons,
      YF: x0 => x0.hostElement,
      YG: x0 => x0.selectionDirection,
      YH: (x0,x1) => new Intl.v8BreakIterator(x0,x1),
      YI: x0 => x0.name,
      YJ: x0 => x0.stop(),
      YK: x0 => x0.barcodeFormat,
      YL: (x0,x1,x2) => ({tryHarder: x0,tryRotate: x1,tryInvert: x2}),
      YM: x0 => x0.value,
      Z: (o0, o1, o2) => [o0, o1, o2],
      ZB: Function.prototype.call.bind(DataView.prototype.getFloat32),
      ZC: Function.prototype.call.bind(String.prototype.toLowerCase),
      ZD: () => new TextDecoder("utf-8", {fatal: true}),
      ZE: x0 => x0.ctrlKey,
      ZF: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      ZG: x0 => x0.selectionStart,
      ZH: x0 => x0.v8BreakIterator,
      ZI: x0 => x0.statusText,
      ZJ: (x0,x1) => { x0.transform = x1 },
      ZK: x0 => x0.rawBytes,
      ZL: () => globalThis.ZXingWASM,
      ZM: x0 => x0.done,
      a: (o0, o1, o2, o3) => [o0, o1, o2, o3],
      aB: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof Float32Array) return 1;
        return 2;
      },
      aC: Object.is,
      aD: () => new TextDecoder("utf-8", {fatal: false}),
      aE: x0 => x0.y,
      aF: x0 => ({runApp: x0}),
      aG: x0 => x0.selectionEnd,
      aH: () => globalThis.Intl,
      aI: x0 => x0.url,
      aJ: x0 => x0.style,
      aK: x0 => x0.y,
      aL: (x0,x1) => { x0.height = x1 },
      aM: x0 => x0.read(),
      b: (x0,x1,x2) => { x0[x1] = x2 },
      bB: Function.prototype.call.bind(DataView.prototype.getUint32),
      bC: x0 => x0.vendor,
      bD: (a, i, v) => a[i] = v,
      bE: x0 => x0.x,
      bF: (handle) => clearInterval(handle),
      bG: x0 => x0.keyCode,
      bH: (x0,x1) => x0.segment(x1),
      bI: x0 => x0.status,
      bJ: x0 => x0.getVideoTracks(),
      bK: x0 => x0.x,
      bL: (x0,x1) => { x0.width = x1 },
      bM: x0 => x0.body,
      c: o => o,
      cB: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof Uint32Array) return 1;
        return 2;
      },
      cC: (x0,x1) => x0.createTextNode(x1),
      cD: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const setValue = dartInstance.exports.$wasmI8ArraySet;
        for (let i = 0; i < length; i++) {
          setValue(wasmArray, wasmArrayOffset + i, jsArray[jsArrayOffset + i]);
        }
      },
      cE: x0 => x0.scrollTop,
      cF: (ms, c) =>
      setInterval(() => dartInstance.exports.$invokeCallback(c), ms),
      cG: (x0,x1) => x0.scrollIntoView(x1),
      cH: x0 => x0.index,
      cI: x0 => x0.getReader(),
      cJ: x0 => x0.getSettings(),
      cK: x0 => x0.resultPoints,
      cL: x0 => x0.height,
      cM: (x0,x1) => new OffscreenCanvas(x0,x1),
      d: (o, p) => o[p],
      dB: Function.prototype.call.bind(DataView.prototype.getInt32),
      dC: (x0,x1) => { x0.id = x1 },
      dD: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const setValue = dartInstance.exports.$wasmI32ArraySet;
        for (let i = 0; i < length; i++) {
          setValue(wasmArray, wasmArrayOffset + i, jsArray[jsArrayOffset + i]);
        }
      },
      dE: x0 => x0.offsetTop,
      dF: () => Date.now(),
      dG: x0 => x0.multiViewEnabled,
      dH: x0 => x0.next(),
      dI: x0 => x0.read(),
      dJ: x0 => x0.facingMode,
      dK: x0 => x0.message,
      dL: x0 => x0.width,
      dM: x0 => x0.assetBase,
      e: () => globalThis,
      eB: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof Int32Array) return 1;
        return 2;
      },
      eC: (x0,x1) => { x0.nonce = x1 },
      eD: x0 => x0.visibilityState,
      eE: x0 => x0.scrollLeft,
      eF: Function.prototype.call.bind(DataView.prototype.getBigInt64),
      eG: (x0,x1) => x0.replaceWith(x1),
      eH: x0 => x0.value,
      eI: x0 => x0.value,
      eJ: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      eK: x0 => x0.videoElement,
      eL: (x0,x1) => { x0.srcObject = x1 },
      eM: x0 => x0.loader,
      f: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      fB: o => o instanceof Uint16Array,
      fC: x0 => x0.nonce,
      fD: (x0,x1,x2) => x0.removeEventListener(x1,x2),
      fE: x0 => x0.offsetLeft,
      fF: Function.prototype.call.bind(DataView.prototype.setBigInt64),
      fG: (x0,x1) => { x0.type = x1 },
      fH: x0 => x0.done,
      fI: x0 => x0.done,
      fJ: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      fK: x0 => x0.decodeContinuously,
      fL: x0 => ({willReadFrequently: x0}),
      fM: () => globalThis._flutter,
      g: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      gB: Function.prototype.call.bind(DataView.prototype.getUint16),
      gC: () => globalThis.window.flutterConfiguration,
      gD: x0 => x0.disconnect(),
      gE: x0 => x0.offsetParent,
      gF: (o, start, length) => new BigInt64Array(o.buffer, o.byteOffset + start, length),
      gG: (x0,x1) => { x0.className = x1 },
      gH: (o, m, a) => o[m].apply(o, a),
      gI: x0 => x0.cancel(),
      gJ: (x0,x1) => x0.append(x1),
      gK: (x0,x1) => new ZXing.BrowserMultiFormatReader(x0,x1),
      gL: (x0,x1,x2) => x0.getContext(x1,x2),
      h: (x0,x1) => ({addView: x0,removeView: x1}),
      hB: o => o instanceof Int16Array,
      hC: (x0,x1) => x0.attachShadow(x1),
      hD: x0 => new Intl.Locale(x0),
      hE: (o, p, r) => o.replaceAll(p, () => r),
      hF: (x0,x1,x2,x3) => x0.pushState(x1,x2,x3),
      hG: (x0,x1) => { x0.tabIndex = x1 },
      hH: x0 => x0.iterator,
      hI: x0 => x0.body,
      hJ: (x0,x1) => x0.createElement(x1),
      hK: (x0,x1) => ({width: x0,height: x1}),
      hL: () => new BarcodeDetector(),
      i: (l, r) => l === r,
      iB: Function.prototype.call.bind(DataView.prototype.getInt16),
      iC: (x0,x1) => x0.createElement(x1),
      iD: x0 => x0.region,
      iE: x0 => x0.deltaMode,
      iF: x0 => x0.history,
      iG: (x0,x1) => { x0.name = x1 },
      iH: () => globalThis.Symbol,
      iI: x0 => x0.headers,
      iJ: () => globalThis.document,
      iK: (x0,x1,x2) => ({width: x0,height: x1,facingMode: x2}),
      iL: x0 => ({formats: x0}),
      j: x0 => x0.random(),
      jB: o => o instanceof Uint8ClampedArray,
      jC: x0 => x0.scale,
      jD: x0 => x0.script,
      jE: x0 => x0.deltaY,
      jF: x0 => x0.search,
      jG: (x0,x1) => { x0.placeholder = x1 },
      jH: (x0,x1) => new Intl.Segmenter(x0,x1),
      jI: x0 => x0.signal,
      jJ: (x0,x1) => { x0.onpause = x1 },
      jK: x0 => x0.facingMode,
      jL: x0 => new BarcodeDetector(x0),
      k: o => o,
      kB: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof Uint8Array) return 1;
        return 2;
      },
      kC: x0 => x0.visualViewport,
      kD: x0 => x0.language,
      kE: x0 => x0.deltaX,
      kF: x0 => x0.location,
      kG: (x0,x1) => { x0.autocomplete = x1 },
      kH: x0 => x0.Segmenter,
      kI: x0 => globalThis.bloopTriggerHaptic(x0),
      kJ: (x0,x1) => { x0.onplay = x1 },
      kK: x0 => x0.height,
      kL: (x0,x1) => x0.detect(x1),
      l: o => {
        if (o === undefined || o === null) return 0;
        if (typeof o === 'number') return 1;
        return 2;
      },
      lB: Function.prototype.call.bind(DataView.prototype.setInt32),
      lC: x0 => x0.devicePixelRatio,
      lD: x0 => x0.languages,
      lE: x0 => x0.wheelDeltaY,
      lF: x0 => x0.pathname,
      lG: (x0,x1) => { x0.name = x1 },
      lH: x0 => x0.buffer,
      lI: (x0,x1) => x0.getRandomValues(x1),
      lJ: (x0,x1) => { x0.controls = x1 },
      lK: x0 => x0.width,
      lL: x0 => x0.rawValue,
      m: () => globalThis.Math,
      mB: Function.prototype.call.bind(DataView.prototype.setUint32),
      mC: x0 => x0.height,
      mD: (x0,x1) => x0.observe(x1),
      mE: x0 => x0.wheelDeltaX,
      mF: (x0,x1,x2,x3) => x0.replaceState(x1,x2,x3),
      mG: (x0,x1) => { x0.placeholder = x1 },
      mH: x0 => x0.wasmMemory,
      mI: () => globalThis.crypto,
      mJ: (x0,x1) => { x0.muted = x1 },
      mK: x0 => x0.attachStreamToVideo,
      mL: x0 => x0.format,
      n: (x0,x1) => x0.prepend(x1),
      nB: Function.prototype.call.bind(DataView.prototype.setInt16),
      nC: x0 => x0.width,
      nD: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1) { return wasmFunction(f,arguments.length,x0,x1) }),
      nE: x0 => x0.key,
      nF: o => {
        const proto = Object.getPrototypeOf(o);
        return proto === Object.prototype || proto === null;
      },
      nG: (x0,x1) => { x0.action = x1 },
      nH: () => globalThis.window._flutter_skwasmInstance,
      nI: l => new DataView(new ArrayBuffer(l)),
      nJ: (x0,x1) => { x0.playsInline = x1 },
      nK: () => new Map(),
      nL: x0 => x0.y,
      o: (x0,x1,x2,x3) => x0.addEventListener(x1,x2,x3),
      oB: Function.prototype.call.bind(DataView.prototype.setUint16),
      oC: x0 => x0.screen,
      oD: x0 => new ResizeObserver(x0),
      oE: x0 => x0.identifier,
      oF: o => Object.keys(o),
      oG: (x0,x1) => { x0.method = x1 },
      oH: () => new TextDecoder(),
      oI: (x0,x1) => x0.transferFromImageBitmap(x1),
      oJ: (x0,x1) => { x0.pointerEvents = x1 },
      oK: (x0,x1,x2) => x0.set(x1,x2),
      oL: x0 => x0.x,
      p: b => !!b,
      pB: Function.prototype.call.bind(DataView.prototype.setUint8),
      pC: (string, times) => string.repeat(times),
      pD: (x0,x1) => x0.getPropertyValue(x1),
      pE: x0 => x0.touches,
      pF: x0 => x0.state,
      pG: (x0,x1) => { x0.noValidate = x1 },
      pH: x0 => x0.debugSkipFontRetryDelay,
      pI: (x0,x1) => x0.getContext(x1),
      pJ: (x0,x1) => { x0.transformOrigin = x1 },
      pK: (x0,x1) => x0.querySelector(x1),
      pL: x0 => x0.cornerPoints,
      q: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      qB: Function.prototype.call.bind(DataView.prototype.setInt8),
      qC: o => {
        if (o === null || o === undefined) return 0;
        if (typeof(o) === 'string') return 1;
        return 2;
      },
      qD: x0 => globalThis.parseFloat(x0),
      qE: x0 => x0.pressure,
      qF: x0 => x0.hash,
      qG: (x0,x1) => x0.removeAttribute(x1),
      qH: (x0,x1,x2) => x0.set(x1,x2),
      qI: (x0,x1) => { x0.height = x1 },
      qJ: (x0,x1) => { x0.objectFit = x1 },
      qK: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      qL: x0 => x0.nextSibling,
      r: (x0,x1) => x0.focus(x1),
      rB: Function.prototype.call.bind(DataView.prototype.getInt8),
      rC: x0 => x0.tabIndex,
      rD: (x0,x1) => x0.getComputedStyle(x1),
      rE: x0 => x0.tiltY,
      rF: x0 => x0.state,
      rG: x0 => x0.isConnected,
      rH: x0 => x0.fontFallbackBaseUrl,
      rI: (x0,x1) => { x0.width = x1 },
      rJ: (x0,x1) => { x0.width = x1 },
      rK: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      rL: (x0,x1) => x0.debug(x1),
      s: () => ({}),
      sB: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof Int8Array) return 1;
        return 2;
      },
      sC: (x0,x1) => x0.contains(x1),
      sD: x0 => x0.documentElement,
      sE: x0 => x0.tiltX,
      sF: (x0,x1) => x0.go(x1),
      sG: x0 => x0.click(),
      sH: (x0,x1,x2) => x0.insertBefore(x1,x2),
      sI: x0 => x0.height,
      sJ: (x0,x1) => { x0.height = x1 },
      sK: (x0,x1) => x0.appendChild(x1),
      sL: x0 => x0.close(),
      t: (o, p, v) => o[p] = v,
      tB: (o, start, length) => new Float64Array(o.buffer, o.byteOffset + start, length),
      tC: x0 => x0.activeElement,
      tD: x0 => x0.computedStyleMap(),
      tE: x0 => x0.pointerType,
      tF: x0 => x0.parentElement,
      tG: (x0,x1) => x0.getElementsByClassName(x1),
      tH: x0 => x0.id,
      tI: x0 => x0.width,
      tJ: x0 => x0.getSupportedConstraints(),
      tK: x0 => x0.head,
      tL: x0 => x0.disconnect(),
      u: () => [],
      uB: (o, start, length) => new Float32Array(o.buffer, o.byteOffset + start, length),
      uC: x0 => x0.parentNode,
      uD: (x0,x1) => x0.get(x1),
      uE: x0 => x0.pointerId,
      uF: (x0,x1) => x0.querySelectorAll(x1),
      uG: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const setValue = dartInstance.exports.$wasmF32ArraySet;
        for (let i = 0; i < length; i++) {
          setValue(wasmArray, wasmArrayOffset + i, jsArray[jsArrayOffset + i]);
        }
      },
      uH: x0 => x0.offsetHeight,
      uI: x0 => x0.rasterEndMilliseconds,
      uJ: x0 => ({ideal: x0}),
      uK: (x0,x1) => { x0.onerror = x1 },
      uL: x0 => x0.remove(),
      v: (a, i) => a.push(i),
      vB: (o, start, length) => new Uint32Array(o.buffer, o.byteOffset + start, length),
      vC: x0 => x0.tagName,
      vD: (o, p) => p in o,
      vE: x0 => x0.getCoalescedEvents(),
      vF: (x0,x1) => x0.requestAnimationFrame(x1),
      vG: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const setValue = dartInstance.exports.$wasmF64ArraySet;
        for (let i = 0; i < length; i++) {
          setValue(wasmArray, wasmArrayOffset + i, jsArray[jsArrayOffset + i]);
        }
      },
      vH: x0 => x0.offsetWidth,
      vI: x0 => x0.rasterStartMilliseconds,
      vJ: (x0,x1,x2) => ({width: x0,height: x1,deviceId: x2}),
      vK: (x0,x1) => x0.removeChild(x1),
      vL: (x0,x1,x2,x3) => x0.removeEventListener(x1,x2,x3),
      w: x0 => new Int8Array(x0),
      wB: (o, start, length) => new Int32Array(o.buffer, o.byteOffset + start, length),
      wC: x0 => x0.target,
      wD: (x0,x1) => { x0.textContent = x1 },
      wE: (x0,x1) => x0.getModifierState(x1),
      wF: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      wG: (x0,x1) => x0.dispatchEvent(x1),
      wH: x0 => x0.stopPropagation(),
      wI: x0 => x0.imageBitmaps,
      wJ: x0 => ({video: x0}),
      wK: (x0,x1) => { x0.onload = x1 },
      wL: (x0,x1) => { x0.src = x1 },
      x: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const getValue = dartInstance.exports.$wasmI8ArrayGet;
        for (let i = 0; i < length; i++) {
          jsArray[jsArrayOffset + i] = getValue(wasmArray, wasmArrayOffset + i);
        }
      },
      xB: (o, start, length) => new Uint16Array(o.buffer, o.byteOffset + start, length),
      xC: x0 => x0.clientY,
      xD: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      xE: s => s.trimLeft(),
      xF: x0 => x0.now(),
      xG: (x0,x1) => x0.createEvent(x1),
      xH: x0 => x0.disabled,
      xI: x0 => x0.canvasKitMaximumSurfaces,
      xJ: (x0,x1) => ({width: x0,height: x1}),
      xK: (x0,x1) => { x0.src = x1 },
      xL: x0 => x0.pause(),
      y: x0 => new Uint8Array(x0),
      yB: (o, start, length) => new Int16Array(o.buffer, o.byteOffset + start, length),
      yC: x0 => x0.clientX,
      yD: x0 => x0.matches,
      yE: s => s.toUpperCase(),
      yF: x0 => x0.performance,
      yG: (x0,x1,x2,x3) => x0.initEvent(x1,x2,x3),
      yH: (x0,x1) => { x0.min = x1 },
      yI: x0 => x0.hostElement,
      yJ: (x0,x1,x2) => ({width: x0,height: x1,facingMode: x2}),
      yK: (x0,x1) => { x0.crossOrigin = x1 },
      yL: x0 => x0.currentTime,
      z: x0 => new Uint8ClampedArray(x0),
      zB: (o, start, length) => new Uint8ClampedArray(o.buffer, o.byteOffset + start, length),
      zC: (x0,x1,x2) => x0.setAttribute(x1,x2),
      zD: (x0,x1) => x0.matchMedia(x1),
      zE: (x0,x1) => x0.test(x1),
      zF: (d, digits) => d.toFixed(digits),
      zG: x0 => x0.readText(),
      zH: (x0,x1) => { x0.max = x1 },
      zI: x0 => x0.location,
      zJ: (x0,x1) => x0.getUserMedia(x1),
      zK: (x0,x1) => { x0.lang = x1 },
      zL: (x0,x1) => { x0.loop = x1 },

    };

    const baseImports = {
      _: dart2wasm,
      Math: Math,
      Date: Date,
      Object: Object,
      Array: Array,
      Reflect: Reflect,
      WebAssembly: {
        JSTag: WebAssembly.JSTag,
      },
      "": new Proxy({}, { get(_, prop) { return prop; } }),

    };

    const jsStringPolyfill = {
      "charCodeAt": (s, i) => s.charCodeAt(i),
      "compare": (s1, s2) => {
        if (s1 < s2) return -1;
        if (s1 > s2) return 1;
        return 0;
      },
      "concat": (s1, s2) => s1 + s2,
      "equals": (s1, s2) => s1 === s2,
      "fromCharCode": (i) => String.fromCharCode(i),
      "length": (s) => s.length,
      "substring": (s, a, b) => s.substring(a, b),
      "fromCharCodeArray": (a, start, end) => {
        if (end <= start) return '';

        const read = dartInstance.exports.$wasmI16ArrayGet;
        let result = '';
        let index = start;
        const chunkLength = Math.min(end - index, 500);
        let array = new Array(chunkLength);
        while (index < end) {
          const newChunkLength = Math.min(end - index, 500);
          for (let i = 0; i < newChunkLength; i++) {
            array[i] = read(a, index++);
          }
          if (newChunkLength < chunkLength) {
            array = array.slice(0, newChunkLength);
          }
          result += String.fromCharCode(...array);
        }
        return result;
      },
      "intoCharCodeArray": (s, a, start) => {
        if (s === '') return 0;

        const write = dartInstance.exports.$wasmI16ArraySet;
        for (var i = 0; i < s.length; ++i) {
          write(a, start++, s.charCodeAt(i));
        }
        return s.length;
      },
      "test": (s) => typeof s == "string",
    };


    

    dartInstance = await WebAssembly.instantiate(this.module, {
      ...baseImports,
      ...additionalImports,
      
      "wasm:js-string": jsStringPolyfill,
    });

    return new InstantiatedApp(this, dartInstance);
  }
}

class InstantiatedApp {
  constructor(compiledApp, instantiatedModule) {
    this.compiledApp = compiledApp;
    this.instantiatedModule = instantiatedModule;
  }

  // Call the main function with the given arguments.
  invokeMain(...args) {
    this.instantiatedModule.exports.$invokeMain(args);
  }
}
