"""Baixa as fotos de fotos.json, corta, uniformiza o tom e gera WebP em public/fotos.

Uso (na raiz do projeto):  python scripts/otimizar-fotos.py [nome ...]
Requer Pillow. "corte" = [centro x, centro y, largura], em fração da imagem; a proporção é 4:5.
Também grava src/data/fotos.gen.json, com as dimensões e os créditos que o site usa.
"""
import io, json, sys, urllib.request
from pathlib import Path
from PIL import Image, ImageEnhance

RAIZ = Path(__file__).resolve().parent.parent
SAIDA = RAIZ / "public" / "fotos"
CACHE = RAIZ / "node_modules" / ".cache" / "fotos"
LARGURAS = [480, 800, 1200]


def baixar(arquivo):
    destino = CACHE / f"{arquivo}.jpg"
    if not destino.exists():
        CACHE.mkdir(parents=True, exist_ok=True)
        url = f"https://images.unsplash.com/{arquivo}?w=2400&fit=max&fm=jpg&q=88"
        destino.write_bytes(urllib.request.urlopen(url, timeout=90).read())
    return Image.open(io.BytesIO(destino.read_bytes())).convert("RGB")


def cortar(img, cx, cy, largura):
    w = img.width * largura
    h = min(w * 1.25, img.height)
    w = h / 1.25
    x = min(max(img.width * cx - w / 2, 0), img.width - w)
    y = min(max(img.height * cy - h / 2, 0), img.height - h)
    return img.crop(tuple(round(v) for v in (x, y, x + w, y + h)))


def main():
    dados = json.loads((Path(__file__).parent / "fotos.json").read_text("utf8"))
    so = set(sys.argv[1:])
    SAIDA.mkdir(parents=True, exist_ok=True)
    indice_arq = RAIZ / "src" / "data" / "fotos.gen.json"
    indice = json.loads(indice_arq.read_text("utf8")) if so and indice_arq.exists() else {}
    for f in dados["fotos"]:
        if so and f["nome"] not in so:
            continue
        img = baixar(f["arquivo"])
        if "corte" in f:
            img = cortar(img, *f["corte"])
        img = ImageEnhance.Color(img).enhance(f.get("saturacao", 0.5))
        img = ImageEnhance.Brightness(img).enhance(0.94)
        larguras = [l for l in f.get("larguras", LARGURAS) if l <= img.width] or [img.width]
        for l in larguras:
            alt = round(img.height * l / img.width)
            img.resize((l, alt), Image.LANCZOS).save(SAIDA / f"{f['nome']}-{l}.webp", quality=76, method=6)
        indice[f["nome"]] = {
            "larguras": larguras,
            "w": larguras[-1],
            "h": round(img.height * larguras[-1] / img.width),
            "autor": f["autor"],
            "fonte": f"https://unsplash.com/photos/{f['id']}",
        }
        if f["nome"] == "hero":
            # Prévia de 1200x630 para WhatsApp e redes sociais, que nem sempre aceitam WebP.
            h = round(img.width * 630 / 1200)
            topo = round((img.height - h) * 0.2)
            img.crop((0, topo, img.width, topo + h)).resize((1200, 630), Image.LANCZOS).save(
                RAIZ / "public" / "compartilhar.jpg", quality=82, optimize=True
            )
        print(f["nome"], larguras)
    indice_arq.write_text(json.dumps(indice, ensure_ascii=False, indent=2) + "\n", "utf8")


if __name__ == "__main__":
    main()
