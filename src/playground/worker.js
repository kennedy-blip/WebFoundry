export function runJavaScriptWorker(code, timeoutMs = 1500) {
  return new Promise(resolve => {
    const workerCode = `
      const serialize = value => {
        try {
          if (typeof value === 'string') return value;
          if (value === null) return 'null';
          if (value === undefined) return 'undefined';
          if (typeof value === 'object') return JSON.stringify(value);
          return String(value);
        } catch (_) { return '[Unserializable value]'; }
      };
      ['log','info','warn','error'].forEach(level => {
        console[level] = (...args) => postMessage({type:'console', level, args:args.map(serialize)});
      });
      try {
        const result = (function(){ ${code} }).call(null);
        if (result && typeof result.then === 'function') result.then(
          value => postMessage({type:'done', result:value == null ? null : serialize(value)}),
          error => postMessage({type:'error', error:error?.message || String(error)})
        );
        else postMessage({type:'done', result:result == null ? null : serialize(result)});
      } catch (error) {
        postMessage({type:'error', error:error?.message || String(error)});
      }`;
    const blob = new Blob([workerCode], { type: 'text/javascript' });
    const url = URL.createObjectURL(blob);
    const worker = new Worker(url);
    const output = [];
    let settled = false;
    const finish = value => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      worker.terminate();
      URL.revokeObjectURL(url);
      resolve(value);
    };
    const timer = setTimeout(() => finish({ output, timedOut: true, error: 'Execution timed out after 1.5 seconds.' }), timeoutMs);
    worker.onmessage = event => {
      if (event.data.type === 'console') output.push(event.data);
      if (event.data.type === 'done') finish({ output, timedOut: false, result: event.data.result });
      if (event.data.type === 'error') finish({ output, timedOut: false, error: event.data.error });
    };
    worker.onerror = event => finish({ output, timedOut: false, error: event.message });
  });
}
