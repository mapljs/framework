export let manifest = Object.create(null),
  flush = ($global, type, id, value) => {
    if (value == null) return manifest[id]?.[type] ?? '';
    (manifest[id] ??= { block: '', defer: '' })[type] += value;
  };
