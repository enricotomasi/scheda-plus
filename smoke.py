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
        browser = pw.chromium.launch(executable_path=os.environ.get("CHROMIUM_PATH", "/usr/bin/chromium"))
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
            p.get_by_role("status").filter(has_text="Piano salvato.").wait_for()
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
        p.get_by_role("heading", name="Anagrafica allievi").wait_for()
        click("＋ Nuovo allievo")
        field("Nome o pseudonimo").fill("Luna")
        click("Salva allievo")
        click("Allievi (1)")
        field("Cerca allievi").fill("inesistente")
        p.get_by_text("Nessun allievo trovato", exact=False).wait_for()
        field("Cerca allievi").fill("luna")
        p.get_by_role("button", name="Modifica Luna", exact=True).click()
        assert field("Nome o pseudonimo").input_value()=="Luna"
        field("Nome o pseudonimo").fill("Luna Corretta")
        field("Data di nascita").fill("1990-04-15")
        click("Salva allievo")
        p.get_by_text("Anagrafica salvata.").wait_for()
        click("Allievi (1)")
        field("Cerca allievi").fill("15/04/1990")
        p.get_by_text("Nascita: 15/04/1990").wait_for()
        p.get_by_role("button", name="Modifica Luna Corretta", exact=True).click()
        assert field("Nome o pseudonimo").input_value()=="Luna Corretta"
        assert field("Data di nascita").input_value()=="1990-04-15"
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
        click("Stampa scheda")
        p.get_by_role("alert").filter(has_text="Salva il piano prima di stampare").wait_for()
        save()
        p.reload()
        p.get_by_role("button",name="Archivia",exact=True).wait_for()
        assert field("Carico").input_value()=="15 kg"
        p.set_viewport_size({"width":1366,"height":900})
        click("Archivio")
        p.locator("section .link").click()
        assert field("Esercizio / variante").is_disabled()
        click("Stampa scheda")
        p.set_viewport_size({"width":375,"height":812})
        p.get_by_role("button",name="Stampa / Salva PDF",exact=True).wait_for()
        assert p.evaluate("document.documentElement.scrollWidth <= innerWidth")
        assert p.get_by_role("button",name="Stampa / Salva PDF",exact=True).is_visible()
        p.set_viewport_size({"width":1366,"height":900})
        for fmt,count,width in [("A4",2,595),("Mini",2,420),("Doppia",1,842)]:
            if fmt!="A4":
                click("Mini A5" if fmt=="Mini" else "Mini doppia")
            if fmt=="A4":
                images=p.locator(".sheet img.print-art")
                assert images.count()==16
                assert images.evaluate_all("(imgs) => Promise.all(imgs.map(async img => {await img.decode(); return img.naturalWidth > 0 && !!img.alt})).then(x => x.every(Boolean))")
            else:
                assert p.locator(".sheet img.print-art").count()==0
            pages=pdf(fmt,count,width)
            if fmt=="A4":
                assert "CC BY-SA 4.0" in " ".join(pages)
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
        click("Stampa scheda")
        for fmt,width in [("A4",595),("Mini",420)]:
            if fmt=="Mini":
                click("Mini A5")
            pages=pdf(fmt+"-lungo",5,width)
            assert all(x in pages[1] for x in ["Push Down","INIZIO","FINE"])
            assert "Esercizio libero" in pages[-1]
        # Nuovo piano senza un piano attivo: quattro cataloghi, salvataggi ripetuti,
        # messaggio di validazione utile e riapertura di una bozza dopo il refresh.
        click("← Torna al piano")
        click("＋ Nuovo allievo")
        field("Nome o pseudonimo").fill("Test fasi")
        click("Salva allievo")
        click("＋ Nuovo piano")
        field("Titolo del piano").fill("Quattro fasi")
        warm = p.locator('[aria-label="Riscaldamento"]')
        warm.get_by_role("button",name="＋ Cyclette",exact=True).click()
        warm.get_by_label("Serie × rip. · Riscaldamento").fill("8 min")
        activation = p.locator('[aria-label="Attivazione"]')
        activation.get_by_role("button",name="＋ Ponte glutei",exact=True).click()
        activation.get_by_label("Serie × rip. · Attivazione").fill("2×12")
        main = p.locator('[aria-label="Esercizi"]')
        assert main.get_by_role("button",name="＋ Aggiungi a mano",exact=True).is_disabled()
        field("Cerca per nome, sinonimo o attrezzo").fill("hack")
        main.get_by_role("button",name="＋ Hack Squat Machine",exact=True).click()
        finale = p.locator('[aria-label="Finale"]')
        finale.get_by_role("button",name="＋ Plank",exact=True).click()
        finale.get_by_label("Serie × rip. · Finale").fill("30 s")
        main.get_by_label("Esercizio / variante").fill("")
        click("Salva piano")
        assert "inserisci il nome" in p.get_by_role("alert").inner_text()
        main.get_by_label("Esercizio / variante").fill("Hack Squat Machine")
        save()
        field("Carico").fill("20 kg")
        save()
        p.reload()
        p.get_by_label("Titolo del piano").wait_for()
        assert field("Titolo del piano").input_value()=="Quattro fasi"
        assert field("Carico").input_value()=="20 kg"
        assert warm.get_by_label("Serie × rip. · Riscaldamento").input_value()=="8 min"
        assert activation.get_by_label("Serie × rip. · Attivazione").input_value()=="2×12"
        assert finale.get_by_label("Serie × rip. · Finale").input_value()=="30 s"
        assert p.locator(".exercise-illustration img").count()==4
        click("Stampa scheda")
        p.locator(".sheet").first.wait_for()
        assert p.locator(".sheet img.print-art").count()==4
        p.pdf(path=out/"quattro-fasi.pdf",prefer_css_page_size=True)
        with fitz.open(out/"quattro-fasi.pdf") as doc:
            content=" ".join(page.get_text() for page in doc)
            assert all(x in content for x in ["Cyclette","Ponte glutei","Hack Squat Machine","Plank","8 min","30 s","Finale"])
            assert "Addome / finale" not in content
        click("← Torna al piano")
        click("Allievi (2)")
        field("Cerca allievi").fill("Test fasi")
        p.once("dialog", lambda d: d.dismiss())
        p.get_by_role("button", name="Elimina Test fasi", exact=True).click()
        assert p.get_by_role("button", name="Elimina Test fasi", exact=True).is_visible()
        p.once("dialog", lambda d: d.accept())
        p.get_by_role("button", name="Elimina Test fasi", exact=True).click()
        p.get_by_text("Allievo eliminato.").wait_for()
        p.get_by_role("button", name="Modifica Luna Corretta", exact=True).wait_for()
        assert p.get_by_role("button", name="Elimina Test fasi", exact=True).count()==0
        print("Anagrafica, ricerca, cancellazione, quattro fasi, salvataggio e PDF: OK")
        browser.close()
    finally:
        server.terminate()
        server.wait()
