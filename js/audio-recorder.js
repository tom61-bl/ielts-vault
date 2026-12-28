/* Pure-JS 16kHz Mono 16-bit PCM WAV Browser Recorder (for Azure Pronunciation Assessment) */
window.IeltsApp = window.IeltsApp || {};

(function(App){
  let mediaStream = null;
  let audioCtx = null;
  let sourceNode = null;
  let processorNode = null;
  let pcmChunks = [];
  let inputSampleRate = 48000;
  let recording = false;

  function downsample(buffer, fromRate, toRate){
    if(fromRate === toRate) return buffer;
    const ratio = fromRate / toRate;
    const newLen = Math.round(buffer.length / ratio);
    const out = new Float32Array(newLen);
    let offsetResult = 0, offsetBuffer = 0;
    while(offsetResult < out.length){
      const nextOffset = Math.round((offsetResult + 1) * ratio);
      let accum = 0, count = 0;
      for(let i = offsetBuffer; i < nextOffset && i < buffer.length; i++){
        accum += buffer[i]; count++;
      }
      out[offsetResult] = count ? accum / count : 0;
      offsetResult++;
      offsetBuffer = nextOffset;
    }
    return out;
  }

  function encodeWav16k(floatSamples){
    const numSamples = floatSamples.length;
    const buf = new ArrayBuffer(44 + numSamples * 2);
    const view = new DataView(buf);
    const writeStr = (off, s) => { for(let i = 0; i < s.length; i++) view.setUint8(off + i, s.charCodeAt(i)); };

    writeStr(0, 'RIFF');
    view.setUint32(4, 36 + numSamples * 2, true);
    writeStr(8, 'WAVE');
    writeStr(12, 'fmt ');
    view.setUint32(16, 16, true);
    view.setUint16(20, 1, true);     // PCM
    view.setUint16(22, 1, true);     // Mono
    view.setUint32(24, 16000, true); // 16kHz
    view.setUint32(28, 32000, true); // ByteRate = 16000 * 2
    view.setUint16(32, 2, true);     // BlockAlign
    view.setUint16(34, 16, true);    // 16-bit
    writeStr(36, 'data');
    view.setUint32(40, numSamples * 2, true);

    let offset = 44;
    for(let i = 0; i < numSamples; i++){
      const s = Math.max(-1, Math.min(1, floatSamples[i]));
      view.setInt16(offset, s < 0 ? s * 0x8000 : s * 0x7FFF, true);
      offset += 2;
    }
    return new Blob([buf], { type: 'audio/wav' });
  }

  const Recorder = {
    isRecording(){ return recording; },
    async start(){
      if(recording) return;
      mediaStream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } });
      const AC = window.AudioContext || window.webkitAudioContext;
      audioCtx = new AC();
      inputSampleRate = audioCtx.sampleRate;
      sourceNode = audioCtx.createMediaStreamSource(mediaStream);
      processorNode = audioCtx.createScriptProcessor(4096, 1, 1);
      pcmChunks = [];
      processorNode.onaudioprocess = e => {
        if(!recording) return;
        pcmChunks.push(new Float32Array(e.inputBuffer.getChannelData(0)));
      };
      sourceNode.connect(processorNode);
      processorNode.connect(audioCtx.destination);
      recording = true;
    },
    async stop(){
      if(!recording) return null;
      recording = false;
      try{ processorNode && processorNode.disconnect(); }catch(e){}
      try{ sourceNode && sourceNode.disconnect(); }catch(e){}
      try{ mediaStream && mediaStream.getTracks().forEach(t => t.stop()); }catch(e){}
      try{ audioCtx && await audioCtx.close(); }catch(e){}

      const totalLen = pcmChunks.reduce((s, c) => s + c.length, 0);
      const merged = new Float32Array(totalLen);
      let off = 0;
      for(const c of pcmChunks){ merged.set(c, off); off += c.length; }
      const down = downsample(merged, inputSampleRate, 16000);
      return encodeWav16k(down);
    }
  };

  App.Recorder = Recorder;
})(window.IeltsApp);
