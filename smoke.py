"""Collaudo locale con Chromium, Playwright e PyMuPDF."""
import os, secrets, subprocess, tempfile
from pathlib import Path
import fitz
from playwright.sync_api import sync_playwright

out = Path(os.environ.get("PDF_DIR", "data/prove"))
out.mkdir(parents=True, exist_ok=True)
with tempfile.TemporaryDirectory() as tmp, sync_playwright() as pw:
    env = dict(os.environ, DATA_DIR=tmp, PORT="31877", HOST="127.0.0.1", NODE_ENV="test")
    password = secrets.token_urlsafe()
    subprocess.run(["node", "server.ts", "--trainer", "prova"], input=password.encode(), env=env, check=True)
    server = subprocess.Popen(["node", "server.ts"], env=env, stdout=subprocess.PIPE)
    try:
        assert server.stdout.readline()
        browser = pw.chromium.launch(executable_path="/usr/bin/chromium")
        p = browser.new_page(viewport={"width": 1366, "height": 900})
        p.set_default_timeout(4000)
        p.on("pageerror", lambda err: print(err))
        p.goto("http://127.0.0.1:31877")
        def click(text):
            p.get_by_role("button", name=text, exact=True).first.click()
        def field(text):
            return p.get_by_label(text, exact=True).first
        def save():
            click("Salva piano")
            p.wait_for_selector('button:has-text("Duplica piano"):enabled')
        def pdf(name, count, width):
            p.locator(".sheet").first.wait_for()
            p.pdf(path=out / (name+".pdf"), prefer_css_page_size=True)
            with fitz.open(out / (name+".pdf")) as doc:
                pages = [page.get_text() for page in doc]
                print(name,len(doc),doc[0].rect)
                assert abs(doc[0].rect.width-width)<3
                assert len(doc)==count, pages
                assert all("Luna" in page and "Peso" not in page for page in pages)
                return pages
        field("Utente").fill("prova")
        field("Password").fill(password)
        click("Accedi →")
        field("Nome o pseudonimo").fill("Luna")
        click("Salva allievo")
        click("Profilo")
        field("Data").fill("2026-03-20")
        field("Peso (kg)").fill("65")
        click("Salva misura")
        p.get_by_text("Correggi").wait_for()
        click("Piani")
        click("＋ Piano di esempio")
        click("Attiva piano")
        click("Duplica piano")
        p.get_by_text("Bozza · #2",exact=False).wait_for()
        assert p.evaluate("document.documentElement.scrollWidth <= innerWidth")
        p.set_viewport_size({"width":375,"height":812})
        assert p.evaluate("document.documentElement.scrollWidth <= innerWidth")
        p.get_by_label("Esercizio / variante").nth(0).fill("Affondi")
        p.get_by_label("Esercizio / variante").nth(1).fill("Plank")
        click("Sposta giù")
        assert field("Esercizio / variante").input_value()=="Plank"
        save()
        click("Attiva piano")
        p.get_by_role("button",name="Archivia",exact=True).wait_for()
        field("Carico").fill("15 kg")
        save()
        p.reload()
        p.get_by_role("button",name="Archivia",exact=True).wait_for()
        assert field("Carico").input_value()=="15 kg"
        p.set_viewport_size({"width":1366,"height":900})
        click("Archivio")
        p.locator("section .link").click()
        assert field("Esercizio / variante").is_disabled()
        click("Anteprima / Stampa")
        for fmt,count,width in [("A4",2,595),("Mini",2,420),("Doppia",1,842)]:
            if fmt!="A4":
                click("Mini A5" if fmt=="Mini" else "Mini doppia")
            pages=pdf(fmt,count,width)
            assert "Hack Squat Machine" in pages[0] and "Curl cavo basso" in pages[-1]
            assert "Plank" not in "".join(pages)
        click("← Torna al piano")
        click("Piani")
        click("＋ Giorno")
        click("＋ Giorno")
        field("Cerca per nome, sinonimo o attrezzo").fill("Esercizio libero")
        click("＋ Aggiungi a mano")
        click("Giorno 1")
        p.get_by_label("Note",exact=True).nth(7).fill("INIZIO "+"ripetizione lenta\n"*32+"FINE")
        save()
        click("Anteprima / Stampa")
        for fmt,width in [("A4",595),("Mini",420)]:
            if fmt=="Mini":
                click("Mini A5")
            pages=pdf(fmt+"-lungo",5,width)
            assert all(x in pages[1] for x in ["Push Down","INIZIO","FINE"])
            assert "Esercizio libero" in pages[-1]
        browser.close()
    finally:
        server.terminate()
        server.wait()
