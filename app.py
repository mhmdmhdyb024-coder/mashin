import io, json, os
from flask import Flask, abort, request, send_file, send_from_directory

ROOT = os.path.dirname(os.path.abspath(__file__))
app = Flask(__name__, static_folder=None)
load = lambda n: json.load(open(os.path.join(ROOT, n), encoding="utf-8"))

@app.get("/")
@app.get("/<name>")
def files(name="index.html"):
    if name not in {"index.html", "style.css", "script.js", "parts.json", "prices.json"}:
        abort(404)
    return send_from_directory(ROOT, name)

@app.get("/quote.pdf")
def quote():
    try:
        from reportlab.pdfgen import canvas
    except ImportError:
        return "PDF needs reportlab: python -m pip install reportlab", 503
    parts, cfg = load("parts.json"), load("prices.json")
    cur = request.args.get("cur", "EUR")
    if cur not in cfg["rates"]:
        abort(400)
    opts = set(request.args.get("opts", "").split(",")) & set(cfg["options"])
    rows = [(f'{p["en"]} x{p["qty"]}', p["price"] * p["qty"]) for p in parts]
    rows += list(cfg["extras"].items()) + [("Option: " + o, cfg["options"][o]) for o in sorted(opts)]
    buf = io.BytesIO()
    c = canvas.Canvas(buf)
    c.drawString(50, 800, "TERRA X-01 - ESTIMATE ONLY (not a supplier quotation)")
    c.drawString(50, 784, "Created by Mohammad Mahdi Abbasi")
    y = 750
    for name, eur in rows + [("TOTAL", sum(v for _, v in rows))]:
        c.drawString(50, y, name)
        c.drawRightString(540, y, f'{eur * cfg["rates"][cur]:,.0f} {cur}')
        y -= 18
    c.save()
    buf.seek(0)
    return send_file(buf, mimetype="application/pdf", as_attachment=True, download_name="TERRA-X01-quote.pdf")

if __name__ == "__main__":
    app.run(port=5000)
