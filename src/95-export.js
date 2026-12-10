/* glTF 2.0 (.glb) export of the live scene — a dev tool, not used by gameplay.

   The bundled three.js has no GLTFExporter, so this builds the container by hand:
   one buffer (positions, normals, vertex colours, indices), one mesh per geometry,
   one node per object / per instanced copy. Blender imports the result with
   File > Import > glTF 2.0 (.glb) and keeps the vertex colours.

   From the console:  __wd.downloadGLB()      → the whole board
                      __wd.exportGLBBase64()   → same bytes as base64
   URL:               ?export=1 downloads on boot. */
(() => {
  const align4 = n => (n + 3) & ~3;

  function Builder() {
    const parts = []; let len = 0;
    return {
      push(ta) {
        const bytes = new Uint8Array(ta.buffer, ta.byteOffset, ta.byteLength);
        const pad = align4(len) - len; if (pad) { parts.push(new Uint8Array(pad)); len += pad; }
        const off = len; parts.push(bytes); len += bytes.byteLength; return off;
      },
      get length() { return len; },
      join() { const out = new Uint8Array(align4(len)); let o = 0; for (const p of parts) { out.set(p, o); o += p.byteLength; } return out; },
    };
  }

  const lines = (n) => n;

  function colorArray(geo, tint) {
    const c = geo.attributes.color;
    if (!c) return null;
    const n = c.count, out = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      out[i * 3] = c.getX(i) * (tint ? tint[0] : 1);
      out[i * 3 + 1] = c.getY(i) * (tint ? tint[1] : 1);
      out[i * 3 + 2] = c.getZ(i) * (tint ? tint[2] : 1);
    }
    return out;
  }

  // One glTF mesh per (geometry, tint). Instanced parts of the same kind share it.
  function makeMesh(o, geo, tint, out) {
    const pos = geo.attributes.position;
    const nPos = pos.count;
    const P = new Float32Array(pos.array.subarray(0, nPos * 3));
    const nrmA = geo.attributes.normal;
    const N = nrmA ? new Float32Array(nrmA.array.subarray(0, nPos * 3)) : null;
    const C = colorArray(geo, tint);
    const idx = geo.index ? (geo.index.array instanceof Uint32Array ? geo.index.array : new Uint32Array(geo.index.array))
      : (() => { const a = new Uint32Array(nPos); for (let i = 0; i < nPos; i++) a[i] = i; return a; })();

    const min = [Infinity, Infinity, Infinity], max = [-Infinity, -Infinity, -Infinity];
    for (let i = 0; i < nPos; i++) for (let k = 0; k < 3; k++) {
      const v = P[i * 3 + k]; if (v < min[k]) min[k] = v; if (v > max[k]) max[k] = v;
    }

    const views = out.bin, acc = out.json.accessors, bv = out.json.bufferViews;
    const addView = (ta, target) => { const off = out.builder.push(ta); bv.push({ buffer: 0, byteOffset: off, byteLength: ta.byteLength, target }); return bv.length - 1; };
    const addAcc = (v, comp, count, type, meta) => { acc.push(Object.assign({ bufferView: v, componentType: comp, count, type }, meta || {})); return acc.length - 1; };

    const vPos = addView(P, 34962), aPos = addAcc(vPos, 5126, nPos, 'VEC3', { min, max });
    let aNrm = null; if (N) { const v = addView(N, 34962); aNrm = addAcc(v, 5126, nPos, 'VEC3'); }
    let aCol = null; if (C) { const v = addView(C, 34962); aCol = addAcc(v, 5126, nPos, 'VEC3'); }
    const vIdx = addView(idx, 34963), aIdx = addAcc(vIdx, 5125, idx.length, 'SCALAR');

    const attrs = { POSITION: aPos }; if (aNrm !== null) attrs.NORMAL = aNrm; if (aCol !== null) attrs.COLOR_0 = aCol;
    const matIdx = materialFor(o.material, !!aCol, out);
    out.json.meshes.push({ name: (o.name || 'part') + (tint ? '@tint' : ''), primitives: [{ attributes: attrs, indices: aIdx, material: matIdx, mode: 4 }] });
    return out.json.meshes.length - 1;
  }

  function materialFor(m, vcol, out) {
    const pbr = { metallicFactor: 0, roughnessFactor: 1 };
    const col = m && m.color ? m.color : null;
    // Shader-mixed surfaces (water carries no vertex colours and a white base) need a
    // stand-in tint, otherwise the pond exports as a white blob.
    const flat = vcol ? [1, 1, 1, 1] : (col ? [col.r, col.g, col.b, 1] : [0.8, 0.8, 0.8, 1]);
    if (!vcol && flat[0] > 0.98 && flat[1] > 0.98 && flat[2] > 0.98) { flat[0] = 0.07; flat[1] = 0.12; flat[2] = 0.16; }
    flat[3] = m && m.opacity !== undefined ? m.opacity : 1;
    const base = flat;
    pbr.baseColorFactor = base;
    const key = base.map(v => v.toFixed(3)).join(',') + '|' + (m && m.emissive ? m.emissive.getHexString() : '-');
    const hit = out.matByKey.get(key); if (hit !== undefined) return hit;
    const mat = { name: 'm' + out.json.materials.length, pbrMetallicRoughness: pbr, doubleSided: !!(m && m.side === 2) };
    if (m && m.transparent && m.opacity !== undefined) { mat.alphaMode = 'BLEND'; mat.pbrMetallicRoughness.baseColorFactor[3] = m.opacity; }
    if (m && m.isMeshBasicMaterial) { mat.extensions = { KHR_materials_unlit: {} }; out.json.extensionsUsed = out.json.extensionsUsed || []; if (!out.json.extensionsUsed.includes('KHR_materials_unlit')) out.json.extensionsUsed.push('KHR_materials_unlit'); }
    if (m && m.emissive && (m.emissive.r || m.emissive.g || m.emissive.b)) mat.emissiveFactor = [m.emissive.r, m.emissive.g, m.emissive.b];
    out.json.materials.push(mat); out.matByKey.set(key, out.json.materials.length - 1);
    return out.json.materials.length - 1;
  }

  function exportGLB(opts) {
    const root = (opts && opts.root) || R.scene;
    const keep = (opts && opts.keep) || null;
    root.updateMatrixWorld(true);
    const out = {
      builder: Builder(), matByKey: new Map(),
      json: { asset: { version: '2.0', generator: 'Light Defender ' + (typeof VERSION === 'string' ? VERSION : '') }, scene: 0, scenes: [{ nodes: [] }], nodes: [], meshes: [], materials: [], accessors: [], bufferViews: [], buffers: [] },
    };
    const meshCache = new Map();
    const tmpTint = [1, 1, 1];
    let nodes = 0, tris = 0, skipped = 0;

    const label = (o) => {
      let n = o, depth = 0;
      while (n && depth++ < 4) { if (n.name) return n.name; n = n.parent; }
      return 'mesh';
    };
    const addNode = (o, mIdx, matrix, suffix) => {
      out.json.nodes.push({ name: label(o) + (suffix || ''), mesh: mIdx, matrix });
      out.json.scenes[0].nodes.push(out.json.nodes.length - 1); nodes++;
    };

    root.traverse(o => {
      if (!o.visible) return;
      if (o.isMesh && o.geometry && o.geometry.attributes.position) {
        if (keep && !keep(o)) { skipped++; return; }
        if (o.material && (o.material.colorWrite === false || o.material.isShaderMaterial)) { skipped++; return; }  // shadow caster / post FX
        if (o.isInstancedMesh) {
          const arr = o.instanceMatrix.array, col = o.instanceColor ? o.instanceColor.array : null;
          for (let i = 0; i < (o.count || 0); i++) {
            const t = col ? [col[i * 3], col[i * 3 + 1], col[i * 3 + 2]] : null;
            const tk = t ? t.map(v => v.toFixed(2)).join(',') : '1,1,1';
            const key = o.geometry.uuid + '|' + tk;
            let mi = meshCache.get(key);
            if (mi === undefined) { mi = makeMesh(o, o.geometry, t, out); meshCache.set(key, mi); }
            const m = new Array(16);
            for (let k = 0; k < 16; k++) m[k] = arr[i * 16 + k];
            for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) m[r * 4 + c] = arr[i * 16 + c * 4 + r];
            addNode(o, mi, m, '@' + i);
            const g = o.geometry.index ? o.geometry.index.count / 3 : o.geometry.attributes.position.count / 3;
            tris += g;
          }
        } else {
          const key = o.geometry.uuid + '|solid';
          let mi = meshCache.get(key);
          if (mi === undefined) { mi = makeMesh(o, o.geometry, null, out); meshCache.set(key, mi); }
          addNode(o, mi, Array.from(o.matrixWorld.elements));
          const g = o.geometry.index ? o.geometry.index.count / 3 : o.geometry.attributes.position.count / 3;
          tris += g;
        }
      }
    });

    const bin = out.builder.join();
    out.json.buffers.push({ byteLength: bin.byteLength });
    const jsonStr = JSON.stringify(out.json);
    const jsonBytes = new TextEncoder().encode(jsonStr);
    const jsonPad = align4(jsonBytes.length) - jsonBytes.length;
    const jsonLen = jsonBytes.length + jsonPad;
    const total = 12 + 8 + jsonLen + 8 + bin.byteLength;
    const buf = new ArrayBuffer(total), dv = new DataView(buf), u8 = new Uint8Array(buf);
    dv.setUint32(0, 0x46546c67, true); dv.setUint32(4, 2, true); dv.setUint32(8, total, true);
    dv.setUint32(12, jsonLen, true); dv.setUint32(16, 0x4e4f534a, true);
    u8.set(jsonBytes, 20); for (let i = 0; i < jsonPad; i++) u8[20 + jsonBytes.length + i] = 0x20;
    const binHdr = 20 + jsonLen;
    dv.setUint32(binHdr, bin.byteLength, true); dv.setUint32(binHdr + 4, 0x004e4942, true);
    u8.set(bin, binHdr + 8);
    exportGLB.last = { nodes, meshes: out.json.meshes.length, materials: out.json.materials.length, tris, bytes: total, skipped };
    return { buffer: buf, stats: exportGLB.last };
  }

  function toBase64(buffer) {
    const bytes = new Uint8Array(buffer); let s = '';
    for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
    return btoa(s);
  }

  function downloadGLB(name, opts) {
    const { buffer, stats } = exportGLB(opts);
    const url = URL.createObjectURL(new Blob([buffer], { type: 'model/gltf-binary' }));
    const a = document.createElement('a');
    a.href = url; a.download = (name || 'lightdefender') + '.glb'; a.click();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
    return stats;
  }

  const api = { exportGLB, exportGLBBase64: (opts) => toBase64(exportGLB(opts).buffer), downloadGLB };
  window.__wdExport = api;
  if (window.__wd) { window.__wd.exportGLB = exportGLB; window.__wd.exportGLBBase64 = api.exportGLBBase64; window.__wd.downloadGLB = downloadGLB; }
  if (typeof HASH !== 'undefined' && HASH.export) setTimeout(() => { try { downloadGLB('lightdefender-board'); } catch (e) { console.error(e); } }, 1500);
})();
