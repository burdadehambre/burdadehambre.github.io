#!/usr/bin/env python3
"""Burda de hambre · APK de cliente para un referido, sin recompilar.

Toma el APK base (firmado o sin firmar), escribe el código del referido dentro de:
  - assets/capacitor.config.json  -> server.url con &ref=CODIGO
  - assets/public/ref.txt         -> CODIGO (lo usa la pantalla sin conexión)
quita la firma vieja, rehace el zip alineado (datos sin comprimir a 4 bytes, .so a 4096,
resources.arsc siempre sin comprimir), firma con apksigner y verifica:
firma válida, certificado esperado y que el código quedó dentro.

Uso:
  hacer-apk-referido.py --base BASE.apk --codigo JUA164 --out JUA164.apk \
      --ks repartidor.p12 --ks-pass-file clave.txt [--alias repartidor] \
      [--apksigner /ruta/apksigner.jar] [--java java] [--cert-sha256 6490...E1FC]
  hacer-apk-referido.py --base BASE.apk --codigo "" ...   (APK base sin referido, solo re-firma)
  hacer-apk-referido.py --leer X.apk                       (muestra el código que lleva)
"""
import argparse, json, os, re, subprocess, sys, tempfile, zipfile, struct
from urllib.parse import urlsplit, urlunsplit, parse_qsl, urlencode

CFG = "assets/capacitor.config.json"
REFTXT = "assets/public/ref.txt"
CERT_DEF = "64907939018c7dc9cade60c22af422c9faed8addb82be39bbe3b1579a9cbe1fc"


def limpiar(c):
    c = re.sub(r"[^A-Z0-9]", "", str(c or "").upper())
    if c and not (4 <= len(c) <= 12):
        raise SystemExit("Código inválido (4 a 12 letras/números): %r" % c)
    return c


def url_con_ref(url, cod):
    p = urlsplit(url)
    q = [(k, v) for k, v in parse_qsl(p.query, keep_blank_values=True) if k != "ref"]
    if cod:
        q.append(("ref", cod))
    return urlunsplit((p.scheme, p.netloc, p.path, urlencode(q), p.fragment))


def es_firma(n):
    return n.startswith("META-INF/") and (n == "META-INF/MANIFEST.MF" or re.search(r"\.(SF|RSA|DSA|EC)$", n))


def leer(apk):
    with zipfile.ZipFile(apk) as z:
        cfg = json.loads(z.read(CFG))
        ref = z.read(REFTXT).decode().strip() if REFTXT in z.namelist() else None
    q = dict(parse_qsl(urlsplit(cfg.get("server", {}).get("url", "")).query))
    return {"server_url": cfg.get("server", {}).get("url"), "ref_url": q.get("ref", ""), "ref_txt": ref,
            "appId": cfg.get("appId"), "appName": cfg.get("appName")}


def reescribir(base, out, cod):
    with zipfile.ZipFile(base) as zin, open(out, "wb") as f:
        zout = zipfile.ZipFile(f, "w")
        vistos = set()
        for i in zin.infolist():
            n = i.filename
            if es_firma(n) or n in vistos:
                continue
            vistos.add(n)
            data = zin.read(n)
            if n == CFG:
                cfg = json.loads(data)
                cfg.setdefault("server", {})["url"] = url_con_ref(cfg["server"]["url"], cod)
                data = (json.dumps(cfg, indent="\t", ensure_ascii=False) + "\n").encode()
            elif n == REFTXT:
                data = cod.encode()
            zi = zipfile.ZipInfo(n, date_time=i.date_time)
            zi.external_attr = i.external_attr
            zi.create_system = i.create_system
            zi.compress_type = zipfile.ZIP_STORED if n == "resources.arsc" else i.compress_type
            if zi.compress_type == zipfile.ZIP_STORED:
                al = 4096 if n.endswith(".so") else 4
                nombre = len(n.encode("utf-8"))
                off = f.tell() + 30 + nombre
                pad = (-off) % al
                zi.extra = b"\x00" * pad
            zout.writestr(zi, data)
        if REFTXT not in vistos:  # APK antiguo sin ref.txt: se agrega
            zi = zipfile.ZipInfo(REFTXT, date_time=(2026, 12, 25, 0, 0, 0))
            zi.compress_type = zipfile.ZIP_DEFLATED
            zout.writestr(zi, cod.encode())
        zout.close()


def revisar_alineacion(apk):
    malos = []
    with zipfile.ZipFile(apk) as z, open(apk, "rb") as f:
        for i in z.infolist():
            if i.compress_type != zipfile.ZIP_STORED:
                if i.filename == "resources.arsc":
                    malos.append("resources.arsc comprimido")
                continue
            f.seek(i.header_offset)
            h = f.read(30)
            nl, el = struct.unpack("<HH", h[26:30])
            off = i.header_offset + 30 + nl + el
            al = 4096 if i.filename.endswith(".so") else 4
            if off % al:
                malos.append("%s desalineado (%d)" % (i.filename, off))
    return malos


def main():
    a = argparse.ArgumentParser()
    a.add_argument("--base"); a.add_argument("--codigo"); a.add_argument("--out")
    a.add_argument("--ks"); a.add_argument("--ks-pass-file"); a.add_argument("--alias", default="repartidor")
    a.add_argument("--apksigner", default=os.environ.get("APKSIGNER_JAR", "/tmp/bt/android-16/lib/apksigner.jar"))
    a.add_argument("--java", default=os.environ.get("JAVA", "java"))
    a.add_argument("--cert-sha256", default=CERT_DEF)
    a.add_argument("--leer")
    o = a.parse_args()
    if o.leer:
        print(json.dumps(leer(o.leer), ensure_ascii=False)); return
    if not (o.base and o.out and o.ks and o.ks_pass_file) or o.codigo is None:
        a.error("faltan --base --codigo --out --ks --ks-pass-file")
    cod = limpiar(o.codigo)
    tmp = tempfile.NamedTemporaryFile(suffix=".apk", delete=False).name
    try:
        reescribir(o.base, tmp, cod)
        subprocess.run([o.java, "-jar", o.apksigner, "sign", "--ks", o.ks, "--ks-type", "PKCS12",
                        "--ks-key-alias", o.alias, "--ks-pass", "file:" + o.ks_pass_file,
                        "--out", o.out, tmp], check=True)
    finally:
        os.unlink(tmp)
    for extra in (o.out + ".idsig",):
        if os.path.exists(extra): os.unlink(extra)
    v = subprocess.run([o.java, "-jar", o.apksigner, "verify", "--print-certs", "-v", o.out],
                       capture_output=True, text=True)
    if v.returncode != 0:
        raise SystemExit("apksigner verify FALLÓ:\n" + v.stdout + v.stderr)
    m = re.search(r"certificate SHA-256 digest: ([0-9a-f]+)", v.stdout)
    if not m or m.group(1) != o.cert_sha256.lower().replace(":", ""):
        raise SystemExit("Certificado distinto al esperado: %s" % (m and m.group(1)))
    malos = revisar_alineacion(o.out)
    if malos:
        raise SystemExit("Alineación mala: " + "; ".join(malos[:5]))
    r = leer(o.out)
    if r["ref_url"] != cod or (r["ref_txt"] or "") != cod:
        raise SystemExit("El código no quedó bien dentro del APK: %r" % r)
    esquemas = [l.split(": ")[0] for l in v.stdout.splitlines() if l.startswith("Verified using") and l.endswith("true")]
    print(json.dumps({"ok": True, "apk": o.out, "codigo": cod, "server_url": r["server_url"],
                      "cert_sha256": m.group(1), "esquemas": esquemas,
                      "bytes": os.path.getsize(o.out)}, ensure_ascii=False))


if __name__ == "__main__":
    main()
