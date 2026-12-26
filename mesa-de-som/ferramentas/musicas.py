"""Músicas do pacote do Atlas VTT (Vindsvept e Scott Buckley, CC BY 4.0) em MP3, todas no mesmo volume: python3 musicas.py <pasta dos brutos> <pasta pronta>/sons/musica"""
import json, subprocess, re, os, sys
AQUI = os.path.dirname(os.path.abspath(__file__)); B, S = sys.argv[1], sys.argv[2]; os.makedirs(S, exist_ok=True)
for e in json.load(open(AQUI + '/../musicas.json')):
    a = f"{B}/musica/{e['id']}.opus"; r = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-i', a, '-af', 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True, text=True).stderr
    I = float(re.findall(r'I:\s+(-?[\d.]+) LUFS', r)[-1]); P = float(re.findall(r'Peak:\s+(-?[\d.]+) dBFS', r)[-1]); g = min(-20 - I, -1.5 - P + 4)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', a, '-map', '0:a', '-map_metadata', '-1', '-af', f'volume={g:.2f}dB,alimiter=limit=0.84:level=false', '-ar', '44100', '-c:a', 'libmp3lame', '-b:a', '128k', f"{S}/{e['id']}.mp3"], check=True); print(e['nome'], round(I, 1), flush=True)
