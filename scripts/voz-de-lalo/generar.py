"""Hace los audios de la voz de Lalo que falten en public/assets/voice/.

Uso (fuera del juego; hace falta ffmpeg y `pip install sherpa-onnx numpy`):

    npx vitest run src/game/audio/lalo-clips.test.ts -u     # pone al día frases.json
    python scripts/voz-de-lalo/generar.py MODELO_VOZ MODELO_TRANSCRIPCION [parte/partes]

MODELO_VOZ: carpeta de sherpa-onnx-supertonic-tts-int8-2026-03-06, de las releases «tts-models» de k2-fsa/sherpa-onnx.
MODELO_TRANSCRIPCION: carpeta de sherpa-onnx-whisper-small, de las releases «asr-models».
De cada frase se hacen hasta TOMAS tomas y se guarda la que mejor se entiende. Los audios que sobran se borran a mano.
"""

import difflib
import json
import re
import subprocess
import sys
import unicodedata
from pathlib import Path

import numpy as np
import sherpa_onnx as so

AQUI = Path(__file__).resolve().parent
SALIDA = AQUI.parents[1] / "public/assets/voice"
VOZ, VELOCIDAD, PASOS, TOMAS = 8, 0.95, 16, 4


def voz(d: Path):
    m = so.OfflineTtsSupertonicModelConfig(
        duration_predictor=str(d / "duration_predictor.int8.onnx"),
        text_encoder=str(d / "text_encoder.int8.onnx"),
        vector_estimator=str(d / "vector_estimator.int8.onnx"),
        vocoder=str(d / "vocoder.int8.onnx"),
        tts_json=str(d / "tts.json"),
        unicode_indexer=str(d / "unicode_indexer.bin"),
        voice_style=str(d / "voice.bin"),
    )
    return so.OfflineTts(so.OfflineTtsConfig(model=so.OfflineTtsModelConfig(supertonic=m, num_threads=1)))


def oido(d: Path):
    return so.OfflineRecognizer.from_whisper(
        encoder=str(d / "small-encoder.int8.onnx"),
        decoder=str(d / "small-decoder.int8.onnx"),
        tokens=str(d / "small-tokens.txt"),
        language="es",
        num_threads=1,
    )


def palabras(t: str) -> list[str]:
    t = "".join(c for c in unicodedata.normalize("NFD", t.lower()) if unicodedata.category(c) != "Mn")
    return re.findall(r"[a-z0-9]+", t)


def parecido(a: str, b: str) -> float:
    return difflib.SequenceMatcher(None, palabras(a), palabras(b)).ratio()


def limpiar(x: np.ndarray, sr: int) -> np.ndarray:
    """Quita el silencio de los extremos e iguala el volumen."""
    alto = np.flatnonzero(np.abs(x) > 0.01)
    x = x[max(0, alto[0] - sr // 20) : alto[-1] + sr // 8]
    fuerte = x[np.abs(x) > 0.02]
    x = x * (0.16 / np.sqrt(np.mean(fuerte**2)))
    return x * min(1.0, 0.85 / np.abs(x).max())


def main() -> None:
    tts, asr = voz(Path(sys.argv[1])), oido(Path(sys.argv[2]))
    parte, partes = map(int, sys.argv[3].split("/")) if len(sys.argv) > 3 else (1, 1)
    frases = json.loads((AQUI / "frases.json").read_text("utf-8"))
    SALIDA.mkdir(parents=True, exist_ok=True)
    for clave, texto in list(frases.items())[parte - 1 :: partes]:
        destino = SALIDA / f"{clave}.mp3"
        if destino.exists():
            continue
        mejor = (-1.0, None, 0, "")
        for _ in range(TOMAS):
            g = so.GenerationConfig()
            g.sid, g.speed, g.num_steps, g.extra = VOZ, VELOCIDAD, PASOS, {"lang": "es"}
            a = tts.generate(texto, g)
            x = np.asarray(a.samples, dtype=np.float32)
            s = asr.create_stream()
            s.accept_waveform(a.sample_rate, x)
            asr.decode_stream(s)
            nota = parecido(texto, s.result.text)
            if nota > mejor[0]:
                mejor = (nota, x, a.sample_rate, s.result.text)
            if nota == 1:
                break
        nota, x, sr, oida = mejor
        orden = ["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(sr), "-ac", "1", "-i", "-"]
        orden += ["-map_metadata", "-1", "-ar", "24000", "-b:a", "40k", str(destino)]
        subprocess.run(orden, input=limpiar(x, sr).astype(np.float32).tobytes(), check=True)
        print(f"{nota:.2f} {clave} {texto}" + ("" if nota == 1 else f"  ->  {oida}"), flush=True)


main()
